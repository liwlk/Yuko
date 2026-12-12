export type TriageProfile = 'empresa' | 'dev';

export type TriageDeliveryMode = 'forwarded' | 'protocol-only';

export type SensitivePiiKind =
  | 'cpf'
  | 'rg'
  | 'credit_card'
  | 'cvv'
  | 'private_key'
  | 'secret_token'
  | 'webhook_url'
  | 'password_assignment'
  | 'email'
  | 'phone';

export type TriageValidationErrorCode =
  | 'INVALID_PAYLOAD'
  | 'INVALID_PROFILE'
  | 'CONSENT_REQUIRED'
  | 'EMPTY_SUMMARY'
  | 'SUMMARY_TOO_LONG'
  | 'CONTACT_HINT_TOO_LONG'
  | 'CATEGORY_CODE_INVALID'
  | 'PII_DETECTED';

export type TriageApiErrorCode =
  | TriageValidationErrorCode
  | 'METHOD_NOT_ALLOWED'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'PAYLOAD_TOO_LARGE'
  | 'INVALID_JSON'
  | 'FORWARD_FAILED';

export interface TriageRequestInput {
  profile?: unknown;
  summaryText?: unknown;
  categoryCode?: unknown;
  lgpdConsent?: unknown;
  contactHint?: unknown;
}

export interface SanitizedTriagePayload {
  profile: TriageProfile;
  summaryText: string;
  categoryCode?: string;
  lgpdConsent: true;
  contactHint?: string;
}

export interface PiiDetectionOptions {
  blockEmails?: boolean;
  blockPhones?: boolean;
}

export interface PiiDetectionResult {
  detected: boolean;
  kinds: SensitivePiiKind[];
}

export interface ValidateTriageOptions extends PiiDetectionOptions {
  timestampMs?: number;
  nonce?: string;
}

export type TriageValidationResult =
  | {
      ok: true;
      data: SanitizedTriagePayload;
      protocolId: string;
    }
  | {
      ok: false;
      status: 400;
      code: TriageValidationErrorCode;
      message: string;
      detectedKinds?: SensitivePiiKind[];
    };

export const MAX_TRIAGE_BODY_BYTES = 16 * 1024;
export const MAX_SUMMARY_CHARS = 4000;
export const MAX_CONTACT_HINT_CHARS = 160;
export const MAX_CATEGORY_CODE_CHARS = 64;

const CATEGORY_CODE_REGEX = /^[A-Za-z0-9_-]{1,64}$/;

const BIDI_AND_INVISIBLE_REGEX = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
const HTML_COMMENT_REGEX = /<!--[\s\S]*?-->/g;
const HTML_TAG_REGEX = /<\/?[a-zA-Z!/?][^>]*>/g;
const DANGEROUS_URI_REGEX = /\b(?:javascript|vbscript)\s*:|\bdata\s*:\s*text\/html/gi;

function stripControlChars(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    const isAllowedControl = code === 0x09 || code === 0x0a;
    const isAsciiControl = (code <= 0x1f && !isAllowedControl) || code === 0x7f;
    if (!isAsciiControl) {
      out += raw[i];
    }
  }
  return out;
}

const CPF_PATTERN = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/;
const LABELED_CPF_PATTERN = /\bcpf\s*[:=#-]?\s*(?:\d[\s.-]?){9,11}\b/i;
const LABELED_RG_PATTERN =
  /\b(?:rg|registro\s+geral|c[eé]dula\s+de\s+identidade)\s*[:=#-]?\s*\d(?:[\s.-]?\d){5,12}(?:[\s-]?[0-9xX])?\b/i;
const CARD_SPAN_PATTERN = /(?:^|[^\d])((?:\d[\s-]?){13,19})(?=$|[^\d])/g;
const CARD_GROUP_PATTERN = /^\d{4}(?:[\s-]\d{4}){2,3}(?:[\s-]\d{1,4})?$/;
const CARD_KEYWORD_PATTERN =
  /\b(?:cart[aã]o|cr[eé]dito|d[eé]bito|mastercard|visa|amex|elo|hipercard)\b/i;
const CVV_PATTERN = /\b(?:cvv|cvc|c[oó]digo\s+de\s+seguran[cç]a)\s*[:=#-]?\s*\d{3,4}\b/i;
const PRIVATE_KEY_PATTERN = /-----BEGIN\s+(?:[A-Z0-9]+\s+)*PRIVATE\s+KEY-----/i;
const SECRET_TOKEN_PATTERN =
  /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{16,}|pk_(?:live|test)_[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/;
const BEARER_HEADER_PATTERN = /\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9._-]{8,}/i;
const DISCORD_WEBHOOK_PATTERN =
  /https?:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+/i;
const PASSWORD_ASSIGNMENT_PATTERN =
  /\b(?:senha|password|passwd|pwd|api[_-]?key|secret[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key|client[_-]?secret|token)\s*[:=]\s*["']?[^\s"'`]{6,}/i;
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
const PHONE_PATTERN = /(?:\+55\s?)?(?:\(?\d{2}\)?\s?)(?:9\d{4}|\d{4})[-\s]?\d{4}\b/;

export function normalizeTriageText(
  raw: string,
  options: { multiline?: boolean } = {},
): string {
  const multiline = options.multiline ?? false;
  let cleaned = stripControlChars(raw.replace(/\r\n?/g, '\n'))
    .replace(BIDI_AND_INVISIBLE_REGEX, '')
    .replace(HTML_COMMENT_REGEX, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(DANGEROUS_URI_REGEX, '[removido]');

  if (multiline) {
    cleaned = cleaned
      .replace(/\t/g, '  ')
      .split('\n')
      .map((line) => line.replace(/[ \u00A0]+$/g, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned;
  }

  return cleaned.replace(/\s+/g, ' ').trim();
}

function isValidLuhn(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    const code = digits.charCodeAt(i) - 48;
    if (code < 0 || code > 9) return false;
    let value = code;
    if (shouldDouble) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function containsCreditCardNumber(text: string): boolean {
  CARD_SPAN_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null = CARD_SPAN_PATTERN.exec(text);
  while (match !== null) {
    const rawCandidate = match[1].trim();
    const digits = rawCandidate.replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 19) {
      if (isValidLuhn(digits)) {
        return true;
      }
      if (CARD_GROUP_PATTERN.test(rawCandidate) || CARD_KEYWORD_PATTERN.test(text)) {
        return true;
      }
    }
    match = CARD_SPAN_PATTERN.exec(text);
  }
  return false;
}

export function detectSensitivePii(
  text: string,
  options: PiiDetectionOptions = {},
): PiiDetectionResult {
  const kinds: SensitivePiiKind[] = [];
  if (!text) {
    return { detected: false, kinds };
  }

  if (CPF_PATTERN.test(text) || LABELED_CPF_PATTERN.test(text)) {
    kinds.push('cpf');
  }
  if (LABELED_RG_PATTERN.test(text)) {
    kinds.push('rg');
  }
  if (containsCreditCardNumber(text)) {
    kinds.push('credit_card');
  }
  if (CVV_PATTERN.test(text)) {
    kinds.push('cvv');
  }
  if (PRIVATE_KEY_PATTERN.test(text)) {
    kinds.push('private_key');
  }
  if (SECRET_TOKEN_PATTERN.test(text) || BEARER_HEADER_PATTERN.test(text)) {
    kinds.push('secret_token');
  }
  if (DISCORD_WEBHOOK_PATTERN.test(text)) {
    kinds.push('webhook_url');
  }
  if (PASSWORD_ASSIGNMENT_PATTERN.test(text)) {
    kinds.push('password_assignment');
  }
  if (options.blockEmails && EMAIL_PATTERN.test(text)) {
    kinds.push('email');
  }
  if (options.blockPhones && PHONE_PATTERN.test(text)) {
    kinds.push('phone');
  }

  return {
    detected: kinds.length > 0,
    kinds,
  };
}

function fnv1a32(input: string, seed = 0x811c9dc5): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function createEntropyToken(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint32Array(2);
    cryptoObj.getRandomValues(bytes);
    return `${bytes[0].toString(16)}${bytes[1].toString(16)}`;
  }
  return Math.random().toString(16).slice(2);
}

export function generateTriageProtocolId(
  payload: Pick<SanitizedTriagePayload, 'profile' | 'summaryText' | 'categoryCode' | 'contactHint'>,
  options: { timestampMs?: number; nonce?: string } = {},
): string {
  const timestampMs = options.timestampMs ?? Date.now();
  const nonce = options.nonce ?? createEntropyToken();

  const date = new Date(timestampMs);
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  const material = [
    payload.profile,
    payload.categoryCode ?? '',
    payload.contactHint ?? '',
    payload.summaryText,
    String(timestampMs),
    nonce,
  ].join('|');

  const h1 = fnv1a32(material, 0x811c9dc5);
  const h2 = fnv1a32(`${nonce}:${material}`, 0x9e3779b9);
  const suffix = `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`
    .slice(0, 6)
    .toUpperCase();

  return `YK-TRI-${year}${month}${day}-${suffix}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const PII_KIND_LABELS: Record<SensitivePiiKind, string> = {
  cpf: 'CPF',
  rg: 'RG',
  credit_card: 'número de cartão',
  cvv: 'código de segurança (CVV/CVC)',
  private_key: 'chave privada',
  secret_token: 'token ou chave de API',
  webhook_url: 'URL de webhook',
  password_assignment: 'senha ou credencial',
  email: 'e-mail pessoal',
  phone: 'telefone pessoal',
};

export function validateTriagePayload(
  rawInput: unknown,
  options: ValidateTriageOptions = {},
): TriageValidationResult {
  if (!isRecord(rawInput)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PAYLOAD',
      message: 'Corpo JSON inválido: envie um objeto estruturado para triagem.',
    };
  }

  const input = rawInput as TriageRequestInput;

  if (input.profile !== 'empresa' && input.profile !== 'dev') {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PROFILE',
      message: 'Campo "profile" inválido: informe "empresa" ou "dev".',
    };
  }

  if (input.lgpdConsent !== true) {
    return {
      ok: false,
      status: 400,
      code: 'CONSENT_REQUIRED',
      message:
        'Consentimento LGPD obrigatório: confirme a ciência antes de enviar a ficha para triagem.',
    };
  }

  if (typeof input.summaryText !== 'string') {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_SUMMARY',
      message: 'Campo "summaryText" obrigatório: preencha o resumo antes de enviar.',
    };
  }

  const normalizedSummary = normalizeTriageText(input.summaryText, { multiline: true });
  if (normalizedSummary.length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_SUMMARY',
      message: 'Campo "summaryText" vazio: gere ou informe um resumo válido para triagem.',
    };
  }

  if (normalizedSummary.length > MAX_SUMMARY_CHARS) {
    return {
      ok: false,
      status: 400,
      code: 'SUMMARY_TOO_LONG',
      message: `Resumo excede o limite máximo de ${MAX_SUMMARY_CHARS} caracteres.`,
    };
  }

  let normalizedCategoryCode: string | undefined;
  if (input.categoryCode !== undefined && input.categoryCode !== null) {
    if (typeof input.categoryCode !== 'string') {
      return {
        ok: false,
        status: 400,
        code: 'CATEGORY_CODE_INVALID',
        message: 'Campo "categoryCode" deve ser uma string alfanumérica curta.',
      };
    }
    const cleanedCode = normalizeTriageText(input.categoryCode, { multiline: false });
    if (cleanedCode.length > 0) {
      if (
        cleanedCode.length > MAX_CATEGORY_CODE_CHARS ||
        !CATEGORY_CODE_REGEX.test(cleanedCode)
      ) {
        return {
          ok: false,
          status: 400,
          code: 'CATEGORY_CODE_INVALID',
          message:
            'Campo "categoryCode" inválido: utilize apenas letras, números, hífen ou sublinhado (até 64 caracteres).',
        };
      }
      normalizedCategoryCode = cleanedCode;
    }
  }

  let normalizedContactHint: string | undefined;
  if (input.contactHint !== undefined && input.contactHint !== null) {
    if (typeof input.contactHint !== 'string') {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_PAYLOAD',
        message: 'Campo "contactHint" deve ser texto simples.',
      };
    }
    const cleanedHint = normalizeTriageText(input.contactHint, { multiline: false });
    if (cleanedHint.length > MAX_CONTACT_HINT_CHARS) {
      return {
        ok: false,
        status: 400,
        code: 'CONTACT_HINT_TOO_LONG',
        message: `Campo "contactHint" excede o limite de ${MAX_CONTACT_HINT_CHARS} caracteres.`,
      };
    }
    if (cleanedHint.length > 0) {
      normalizedContactHint = cleanedHint;
    }
  }

  const piiCombined = new Set<SensitivePiiKind>();
  for (const fieldText of [normalizedSummary, normalizedContactHint ?? '', normalizedCategoryCode ?? '']) {
    const scan = detectSensitivePii(fieldText, {
      blockEmails: options.blockEmails,
      blockPhones: options.blockPhones,
    });
    for (const kind of scan.kinds) {
      piiCombined.add(kind);
    }
  }

  if (piiCombined.size > 0) {
    const detectedKinds = Array.from(piiCombined);
    const labels = detectedKinds.map((kind) => PII_KIND_LABELS[kind]).join(', ');
    return {
      ok: false,
      status: 400,
      code: 'PII_DETECTED',
      detectedKinds,
      message: `Dados sensíveis ou credenciais detectados (${labels}). Remova CPF, RG, cartão, senhas ou chaves de acesso antes de enviar pela triagem.`,
    };
  }

  const sanitized: SanitizedTriagePayload = {
    profile: input.profile,
    summaryText: normalizedSummary,
    lgpdConsent: true,
    ...(normalizedCategoryCode !== undefined ? { categoryCode: normalizedCategoryCode } : {}),
    ...(normalizedContactHint !== undefined ? { contactHint: normalizedContactHint } : {}),
  };

  const protocolId = generateTriageProtocolId(sanitized, {
    timestampMs: options.timestampMs,
    nonce: options.nonce,
  });

  return {
    ok: true,
    data: sanitized,
    protocolId,
  };
}
