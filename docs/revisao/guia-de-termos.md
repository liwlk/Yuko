# Guia de termos — revisão e conciliação institucional Yuko

Fontes canônicas oficiais conciliadas: **`Manual Institucional da Yuko - v1.0.pdf`** e **`Termo de Prestação de Serviços e Política Comercial da Yuko - v1.0.pdf`** (consultados diretamente via Google Drive e consolidados na branch `feat/impeccable-conformity`).

## 1. Termos padronizados (usar sempre esta forma)

| Termo canônico | Explicação em linha na 1ª ocorrência da página | Evitar | Ref. |
|---|---|---|---|
| Comunidade técnica Yuko | — (a Yuko é uma comunidade, não uma empresa contratada) | "nossa empresa", "a Yuko garante" | Manual §1.2 |
| Respaldo coletivo | "respaldo coletivo" (revisão por 2+ pares e método transparente) | "exatidão", "garantia total" | Manual §7.4 |
| Fase de implantação | "em implantação gradual" / "em fase de estruturação" | sugerir operação madura ou escala | Manual §1.3 |
| Ciclo de Entrega Assistida | "6 etapas do Ciclo" (do pedido ao suporte) | "6 passos", "6 fases" soltos, dupla numeração `1.`–`6.` | Manual §8 |
| Extensões da marca | "6 extensões" (`Yuko Field`, `Yuko Dev`, `Yuko Make`, `Yuko Place`, `Yuko Work`, `Yuko Inline`) | chamar extensões de "áreas de serviço" ou "categorias" | Manual §4.3 |
| Frentes de atuação | "6 frentes internas" | confundir com extensões | Manual §5 |
| Categorias de pedido | "6 categorias de pedido" (seletor no simulador) | "6 serviços", "6 etapas" | Simulador |
| Revisão por pares | "revisão por 2+ pares" / "1 dev + 2+ pares" | "4+ pessoas", "1 + 2+ pares" | Manual §8.4 |
| Combinado | "combinado (escopo escrito com critérios de aceitação)" | "combinado de boca", "acordo verbal" | Manual §9 |
| Critérios de aceitação | "critérios de aceitação (condições objetivas do pronto)" | "aceite garantido" | Manual §9 |
| Homologação | "homologação (aprovação final pela microempresa)" | "aprovação automática" | Manual §8.5 |
| Ambiente de testes | "ambiente de testes (staging), separado do sistema oficial" | "testado 100%" | Manual §10.4 |
| Responsável de suporte | "responsável de suporte nomeado, pelo período combinado" | "suporte garantido", "suporte vitalício" | Manual §8.6 |
| Regra dos 5 dias úteis | "após mais de 5 dias úteis sem resposta nem justificativa, registra-se a vacância, os acessos são revogados e outro par assume" | "regra 5d", "regra dos 5 dias" sem "úteis", `> 5 dias`, "anti-abandono" | Manual §7.4 |
| Transferência de contexto | "avisar na issue e realizar push compulsório de branches, tarefas e decisões antes de se afastar" | manter código ou credenciais locais | Manual §7.4 |
| Criticidade Operacional | "Nível de Criticidade Operacional (gargalos centrais que travam a operação da microempresa)" | omitir critérios de priorização | Manual §8.1 |
| Triagem de pedidos | "o pedido pode ser recusado ou repriorizado com orientação; sem prazo fixo (SLA) publicado para resposta inicial" | "todo pedido é atendido", SLA inventado | Manual §8.1 |
| Ficha de acompanhamento | "ficha de acompanhamento (issue de registro, obrigatória)" | "ticket", "protocolo" | Manual §9 |
| Commits semânticos | "`feat`, `fix`, `refactor`, `chore`, `docs` vinculados à issue" | omitir `chore` | Manual §10.3 |
| Padronização automática | "formatadores e linters na raiz do projeto" | — | Manual §10.3 |
| Segurança & auditoria pré-encerramento | "SQLi/XSS, HTTPS/TLS, Argon2/bcrypt, modelo `.env.example` e auditoria automatizada de dependências antes de encerrar os testes" | "blindagem", "proteção contra invasões", "à prova de ataques" | Manual §10.5 |
| Dados sintéticos | "dados sintéticos ou anonimizados em desenvolvimento local e staging (Regra de Ouro)" | "zero dados reais", "dados reais em testes" | Manual §13.3 |
| LGPD (Controladora / Operador) | "microempresa como Controladora; desenvolvedores como Operadores técnicos; não substitui assessoria jurídica" | "conformidade total", "100% LGPD", "garantia legal" | Manual §13.3, §1.2 |
| Responsabilidade individual | "cada participante responde pelos próprios atos profissionais; sem vínculo empregatício nem societário" | "a Yuko responde por tudo" | Manual §1.2, §13.4 |
| Chancela coletiva | "chancela coletiva (método, revisão por 2+ pares e rastreabilidade)" | "garantia institucional" | Manual §7.4 |
| Complexidade indicativa (`Piso ↔ Teto · Nível 1–4`) | "faixa indicativa de complexidade (sem valores em R$)" | "Nível de custo", valores numéricos `1200–7800` | Termo §2 |
| Assinatura Mensal & Termo Aditivo | "Assinatura Mensal (Mensalidade-Base, Termo §2.2) e Termo Aditivo (§2.3) em contrato bilateral direto" | `Cliente` no simulador, preço fechado no portal | Termo §2.1–2.3 |
| Titularidade & Desligamento Assistido | "domínios, servidores, dados e código sob medida pertencem à microempresa; Desligamento Assistido sem multa nem vendor lock-in" | "Vendor Lock-in Zero", placeholders `[valor]`/`[R$]` | Termo §5.2, §8.3, §9.1–9.2 |
| Canais no Discord | "`Canais Institucionais e Gerais` (Recepção), `Canais de Conhecimento Técnico`, `Canais Temporários de Projetos Ativos`" | `#projetos-ativos`, `#conhecimento-tecnico` inventados | Manual §6.2 |

## 2. Palavras e padrões proibidos (`CONF-01..CONF-08`)

- **Proibidos em HTML/JS público:** `"garantido/garantia"` (como promessa), `"exatidão"`, `"blindagem"`, `"nenhum projeto fica na mão"`, `"palco de continuidade"`, `"Do zero"`, `"zero"` (como advérbio/adjetivo em UI, inclusive `"zero dados"`, `"zero código"`, `"zero ambiente tóxico"`, `"Vendor Lock-in Zero"` — usar `"sem..."` ou `"nenhum..."`), `"regra 5d"`, `"regra dos 5 dias"` sem `"úteis"`, `> 5 dias`, `"1 + 2+ pares"`, `"Nível de custo"`, `"Gerar indicação"`, `"INDICAÇÃO DE EXPERIÊNCIA"`, valores BRL (`1200–7800`), placeholders `[...]`, e contatos externos inventados (`mailto:`, `tel:`, `wa.me`, `whatsapp.com`).

## 3. Estilo & Escopo (`P11`)

- PT-BR claro, frases curtas, voz ativa e sujeito explícito ("a comunidade", "o desenvolvedor executor", "a microempresa").
- Explicar termos técnicos na 1ª ocorrência da página, sem prometer fatos comerciais numéricos não fixados pelo `Termo v1.0`.
- **Escopo de linhagem (`P11` / `CONF-08`):** a referência a `NYX → Expliance → Yuko` fica restrita exclusivamente a `/manual/#origem` (e glossário) e à subseção histórica dedicada dentro de `/extensoes/#fundamentos` (nunca em `/`, `/ciclo/`, `/governanca/`, `404` nem no `<title>`, `<meta description>` ou `.hero-lead` de `/extensoes/`).
