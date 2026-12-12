import process from 'node:process';
import {
  MAX_TRIAGE_BODY_BYTES,
  validateTriagePayload,
  type TriageApiErrorCode,
  type TriageDeliveryMode,
} from '../src/lib/triage-validation.js';

const WEBHOOK_TIMEOUT_MS = 4000;

interface TriageSuccessResponse {
  ok: true;
  protocolId: string;
  mode: TriageDeliveryMode;
  message: string;
}

interface TriageErrorResponse {
  ok: false;
  code: TriageApiErrorCode;
  message: string;
  protocolId?: string;
}

function jsonResponse(
  payload: TriageSuccessResponse | TriageErrorResponse,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function isJsonContentType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) return false;
  const mediaType = contentTypeHeader.split(';')[0]?.trim().toLowerCase() ?? '';
  return mediaType === 'application/json';
}

type BodyReadResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; code: 'INVALID_JSON' | 'PAYLOAD_TOO_LARGE'; message: string };

async function readJsonBodyWithLimit(request: Request, maxBytes: number): Promise<BodyReadResult> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const parsedLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Corpo da requisição excede o limite de 16 KB.',
      };
    }
  }

  if (!request.body) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Corpo JSON ausente na requisição.',
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return {
            ok: false,
            status: 413,
            code: 'PAYLOAD_TOO_LARGE',
            message: 'Corpo da requisição excede o limite de 16 KB.',
          };
        }
        chunks.push(value);
      }
    }
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Não foi possível ler o corpo JSON enviado.',
    };
  }

  if (totalBytes === 0) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Corpo JSON vazio na requisição.',
    };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let rawText: string;
  try {
    rawText = new TextDecoder('utf-8', { fatal: true }).decode(merged);
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Codificação UTF-8 inválida no corpo JSON.',
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'JSON malformado na requisição.',
    };
  }
}

const LOCAL_HTTP_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function isProductionRuntime(): boolean {
  return process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
}

function parseWebhookUrl(rawUrl: string | undefined): URL | null {
  const trimmed = rawUrl?.trim() ?? '';
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) {
      return null;
    }
    if (parsed.protocol === 'https:') {
      return parsed;
    }
    if (
      !isProductionRuntime() &&
      parsed.protocol === 'http:' &&
      LOCAL_HTTP_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method.toUpperCase() !== 'POST') {
      return jsonResponse(
        {
          ok: false,
          code: 'METHOD_NOT_ALLOWED',
          message: 'Método não permitido. Utilize POST com Content-Type application/json.',
        },
        405,
        { Allow: 'POST' },
      );
    }

    if (!isJsonContentType(request.headers.get('content-type'))) {
      return jsonResponse(
        {
          ok: false,
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Content-Type inválido. Utilize application/json.',
        },
        415,
      );
    }

    const bodyRead = await readJsonBodyWithLimit(request, MAX_TRIAGE_BODY_BYTES);
    if ('code' in bodyRead) {
      return jsonResponse(
        {
          ok: false,
          code: bodyRead.code,
          message: bodyRead.message,
        },
        bodyRead.status,
      );
    }

    const validation = validateTriagePayload(bodyRead.data);
    if ('code' in validation) {
      return jsonResponse(
        {
          ok: false,
          code: validation.code,
          message: validation.message,
        },
        validation.status,
      );
    }

    const { data, protocolId } = validation;
    const rawWebhookEnv = process.env.YUKO_TRIAGE_WEBHOOK_URL?.trim() ?? '';

    if (!rawWebhookEnv) {
      return jsonResponse(
        {
          ok: true,
          protocolId,
          mode: 'protocol-only',
          message: `Ficha validada com protocolo ${protocolId}. Nenhum encaminhamento externo automático está ativo neste ambiente; utilize este código junto ao resumo (.txt ou cópia) nos Canais Institucionais e Gerais no Discord ou via Yuko Field.`,
        },
        200,
      );
    }

    const webhookUrl = parseWebhookUrl(rawWebhookEnv);
    if (!webhookUrl) {
      return jsonResponse(
        {
          ok: false,
          code: 'FORWARD_FAILED',
          protocolId,
          message: `Configuração de encaminhamento indisponível. Guarde o protocolo ${protocolId} e utilize o download .txt ou cópia local para envio via Discord ou Yuko Field.`,
        },
        502,
      );
    }

    const forwardedPayload = {
      protocolId,
      profile: data.profile,
      categoryCode: data.categoryCode ?? null,
      summaryText: data.summaryText,
      contactHint: data.contactHint ?? null,
      lgpdConsent: true as const,
      receivedAt: new Date().toISOString(),
      source: 'yuko-web-triagem',
    };

    try {
      const upstreamResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'User-Agent': 'yuko-triagem/1.0',
        },
        body: JSON.stringify(forwardedPayload),
        redirect: 'error',
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });

      if (!upstreamResponse.ok) {
        return jsonResponse(
          {
            ok: false,
            code: 'FORWARD_FAILED',
            protocolId,
            message: `Não foi possível encaminhar automaticamente agora (protocolo ${protocolId}). Baixe o .txt ou copie o resumo para encaminhamento via Discord ou Yuko Field.`,
          },
          502,
        );
      }

      return jsonResponse(
        {
          ok: true,
          protocolId,
          mode: 'forwarded',
          message: `Ficha validada e encaminhada para triagem com protocolo ${protocolId}. Guarde este código para referência na etapa de recepção.`,
        },
        200,
      );
    } catch {
      return jsonResponse(
        {
          ok: false,
          code: 'FORWARD_FAILED',
          protocolId,
          message: `Tempo esgotado ou falha no encaminhamento automático (protocolo ${protocolId}). Baixe o .txt ou copie o resumo para encaminhamento via Discord ou Yuko Field.`,
        },
        502,
      );
    }
  },
};
