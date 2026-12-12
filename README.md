# Yuko — Site Institucional (v2.0 · Astro + React 19 + TypeScript)

Site institucional da **Yuko**, estruturado a partir do **Manual Institucional da Yuko — v1.0** e do **Termo de Prestação de Serviços e Política Comercial da Yuko — v1.0**, desenvolvido sobre uma arquitetura estática moderna inspirada no **Material You 3 Expressive**.

## Stack & Arquitetura

- **Runtime & Build**: Node.js + **Astro** (`site: 'https://yuko-one.vercel.app'`, `output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `@astrojs/sitemap`)
- **Ilhas Interativas**: **React 19** (`@astrojs/react`) + **TypeScript** (modo estrito com `@/*` mapeado para `src/*`)
- **Tipografia Self-Hosted**: `@fontsource-variable/fraunces` (display/títulos), `@fontsource-variable/dm-sans` (corpo/UI) e `@fontsource-variable/jetbrains-mono` (códigos, pré-visualizações e badges)
- **Estilização & Tokens**: **Tailwind CSS v4** (`@tailwindcss/vite`) integrado ao sistema de tokens M3 Expressive com semente padrão **Monocromático Oslo** (`oslo`, `#fafafa` / `#0e1012`) + 4 temas adaptativos opcionais (`terracota`, `botanico`, `oceanico`, `ameixa`), bordas `--md-outline-ui` com contraste WCAG 1.4.11 e contraste de texto WCAG 1.4.3
- **Motion & Scroll**:
  - **GSAP (`ScrollTrigger`)** e **Lenis** sincronizados para coreografia do Hero SVG e do palco **Continuidade na Prática** (`#continuidade`), respeitando `prefers-reduced-motion` e `[data-motion="calm"]`
- **Qualidade & Testes**:
  - `npm run typecheck` (`astro check && tsc --noEmit`) e `npx tsc -p tests/e2e/tsconfig.json --noEmit`
  - `npm run lint` (`eslint.config.mjs` com ESLint 10, `typescript-eslint`, `eslint-plugin-astro`, `eslint-plugin-jsx-a11y-x`, `eslint-plugin-react-hooks`)
  - **Playwright + `@axe-core/playwright`** (`playwright.config.ts`, `tests/e2e/` — Tiers 1–5, 63 testes incluindo conformidade `CONF-01..08`, WCAG 2.2 AA, `/api/triagem/` e `#diagnostico-prontidao`)
  - **CI**: `.github/workflows/ci.yml`
- **Recepção Opcional & Anti-PII (`P9`)**:
  - Endpoint serverless **`api/triagem.ts`** (`POST /api/triagem/`) apoiado pelo módulo compartilhado **`src/lib/triage-validation.ts`** (validação JSON `<= 16 KB`, `lgpdConsent: true`, remoção de controles/HTML/URIs perigosas e bloqueio `400 PII_DETECTED`). Sem `YUKO_TRIAGE_WEBHOOK_URL` responde em modo `protocol-only` (`200`, sem chamadas externas); com webhook `https:` configurado (ou `http:` local em `localhost`/`127.0.0.1`) encaminha via `POST` (`4000 ms`, `mode: 'forwarded'` ou `502 FORWARD_FAILED` preservando `protocolId` para fallback local `.txt` + cópia + Discord/`Yuko Field`).
- **Deploy & Licença (`P8`)**:
  - Configurado para **GitHub** e **Vercel** (`vercel.json` com `cleanUrls: true`, `trailingSlash: true`, rewrite `/api/triagem/` → `/api/triagem`, `Cache-Control: no-store` em `/api/*`, cache imutável para `/_astro/*`, CSP estrito `connect-src 'self'` e cabeçalhos de segurança).
  - Licenciado sob **MIT** (`LICENSE` na raiz e `"license": "MIT"` em `package.json`, alinhado ao `Termo v1.0 §9.2` para bibliotecas e componentes comunitários, preservando titularidade exclusiva da microempresa sobre código sob medida mediante quitação em `§9.1`).

## Rotas e Estrutura do Projeto

```text
Yuko/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── ingresso-desenvolvedor.yml # Ficha estruturada de ingresso na rede (P7 / ALE-107)
│   │   └── triagem-microempresa.yml   # Ficha de triagem de demandas com guarda anti-PII (ALE-107)
│   └── workflows/
│       └── ci.yml                   # Pipeline de verificação (typecheck, lint, build, E2E)
├── api/
│   └── triagem.ts                   # Vercel Function POST /api/triagem/ (protocol-only ou webhook)
├── docs/
│   ├── operacao/
│   │   ├── kit-conversao-simulador.md       # Guia #simulador → triagem → issue → Anexo I
│   │   └── template-anexo-i-termo-v1.md     # Minuta editável em branco do Anexo I (Termo v1.0)
│   └── revisao/
│       ├── parecer-tecnico-juridico-ale103.md # Parecer de conformidade jurídica/LGPD
│       └── ...                              # Guias e relatórios de revisão editorial
├── public/
│   ├── favicon.ico
│   └── assets/
│       ├── apple-touch-icon.png     # Ícone Apple Touch (180x180)
│       ├── favicon.svg              # Ícone vetorial em alto contraste
│       └── og-yuko-v2.png           # Imagem Open Graph / Twitter (1200x630)
├── src/
│   ├── components/
│   │   ├── Footer.astro             # Rodapé nas variantes monument e compact
│   │   ├── GlossaryExplorer.tsx     # Ilha React para busca e filtro por categoria no glossário
│   │   ├── GovernanceChecklist.tsx  # Ilha React (#diagnostico-prontidao) em /governanca/#privacidade
│   │   ├── governance-checklist.css # Estilos dedicados do autodiagnóstico Continuidade & LGPD
│   │   ├── HeroSculpture.tsx        # Ilha React/GSAP para coreografia do Hero SVG (4 pétalas + 3 nós)
│   │   ├── SplitButton.tsx          # Split button acessível para atalhos rápidos
│   │   ├── ThemeControls.tsx        # Seletor Aparência (5 sementes, Claro/Escuro, Expressivas/Suaves)
│   │   ├── TopBar.astro             # Barra superior flutuante e navegação mobile
│   │   ├── YukoContinuityStage.tsx  # Palco de continuidade (#continuidade)
│   │   ├── YukoMark.astro           # Emblema vetorial inline oficial da Yuko
│   │   └── YukoOrderSimulator.tsx   # Simulador (Microempresa | Desenvolvedor, Termo v1.0 e /api/triagem/)
│   ├── data/
│   │   ├── core.ts                  # Constantes globais, sementes, navegação e URLs oficiais
│   │   ├── home.ts                  # Dados da página inicial (Hero, Públicos, Pilares, Dúvidas P1–P9)
│   │   ├── pages.ts                 # Subpáginas, critérios P5/P7 e glossário categorizado
│   │   ├── simulator.ts             # Matriz adimensional, guias pós-resumo e config de /api/triagem/
│   │   └── yuko.ts                  # Barrel tipado unificando core, home, simulator e pages
│   ├── layouts/
│   │   └── BaseLayout.astro         # Shell compartilhado, ClientRouter, SEO/JSON-LD, Lenis e Footer
│   ├── lib/
│   │   └── triage-validation.ts     # Sanitização, guarda anti-PII e geração de protocolId YK-TRI-*
│   ├── pages/
│   │   ├── index.astro              # / — Visão Geral, Hero, Continuidade, Simulador e Dúvidas
│   │   ├── extensoes.astro          # /extensoes/ — Extensões & Rede (Fundamentos, 6 Extensões, 6 Frentes, Discord)
│   │   ├── ciclo.astro              # /ciclo/ — Ciclo (#etapas, #triagem P5, #registro, #papeis P7, #modelo-comercial)
│   │   ├── governanca.astro         # /governanca/ — Qualidade/MIT, Segurança, LGPD + Checklist e Ética
│   │   ├── manual.astro             # /manual/ — Quadro (<dl>), Origem/Termo v1.0 (MIT) e Glossário
│   │   ├── 404.astro                # /404 — Página de erro PT-BR (noindex, nofollow)
│   │   └── robots.txt.ts            # Geração de /robots.txt com Sitemap oficial
│   ├── scripts/
│   │   ├── lenis-manager.ts         # Ciclo de vida do Lenis integrado ao GSAP ScrollTrigger
│   │   ├── scroll-choreography.ts   # Revelações e progresso de leitura respeitando motion
│   │   └── theme-favicon.ts         # Sincronização de tema e favicon SVG dinâmico
│   └── styles/
│       ├── global.css               # Entrada CSS importando tokens, shell, home e subpages
│       ├── tokens.css               # Design tokens M3 Expressive (5 sementes x 2 modos, --md-outline-ui)
│       ├── shell.css                # TopBar, Aparência, botões, cards e Footer
│       ├── sections-home.css        # Estilos da página inicial e base do simulador
│       └── sections-subpages.css    # Estilos das subpáginas, glossário e overrides do simulador
├── tests/
│   └── e2e/                         # Suíte E2E Playwright (Tiers 1–5, 63 testes) e auditoria CONF-01..08
├── .env.example                     # Modelo seguro de variáveis (YUKO_TRIAGE_WEBHOOK_URL sem segredos)
├── LICENSE                          # Licença MIT oficial (Copyright (c) 2026 Yuko)
├── PENDENCIAS.md                    # Matriz consolidada das resoluções institucionais P1–P12
├── astro.config.mjs
├── eslint.config.mjs
├── playwright.config.ts
├── tsconfig.json
└── vercel.json
```

## Resoluções Institucionais (`P5`, `P7`, `P8`, `P9`) & Operação

- **`P5` — Triagem e critérios de recusa (`ALE-105`, `Manual §8.1` & `§1.3`)**: `/ciclo/#triagem` (`TRIAGE_REFUSAL_CRITERIA`) e o FAQ formalizam 4 critérios objetivos de recusa (escopo/Manual, disponibilidade voluntária da rede, criticidade incompatível e risco técnico/LGPD) junto à priorização por `Nível de Criticidade Operacional`, sem publicar SLA fixo na implantação gradual.
- **`P7` — Habilitação de revisores `2+` (`ALE-105`, `Manual §7.2`, `§8.4`)**: `/ciclo/#papeis` (`REVIEWER_QUALIFICATION_CRITERIA`), o glossário e `.github/ISSUE_TEMPLATE/ingresso-desenvolvedor.yml` formalizam os 4 critérios de habilitação (domínio comprovado da stack, adesão ao Manual v1.0 e DoD `§10.2–10.5`, independência em relação ao Executor e validação técnica por pares).
- **`P8` — Licença MIT & titularidade (`ALE-108`, `Termo §9.1–9.3`)**: `LICENSE` (MIT) na raiz e `package.json` regem componentes e bibliotecas comunitárias (`§9.2`), enquanto o código original sob medida passa à titularidade exclusiva da microempresa mediante quitação (`§9.1`), documentado em `/governanca/#arquitetura`, `/ciclo/#modelo-comercial` e `/manual/`.
- **`P9` — Recepção complementar no simulador (`ALE-106` / `ALE-109`)**: geração inicial do resumo segue **100% local** (0 requisições de rede); após gerar o resumo em `.sim-what-next`, o usuário pode optar pelo envio voluntário em `POST /api/triagem/` mediante checkbox de consentimento LGPD explícito, mantendo o fallback permanente via `.txt`, cópia local, `Canais Institucionais e Gerais` no Discord e `Yuko Field`.
- **Autodiagnóstico & Kit Operacional (`ALE-119`, `ALE-107`)**: `<GovernanceChecklist />` (`#diagnostico-prontidao` em `/governanca/#privacidade`) oferece checklist gratuito 100% local de Continuidade & LGPD com exportação via cópia para levar ao `/#simulador`, e `docs/operacao/` + `.github/ISSUE_TEMPLATE/` padronizam o fluxo até o `Anexo I` do `Termo v1.0`.

## Variáveis de Ambiente (`.env.example`)

- Copie `.env.example` para `.env` apenas localmente quando precisar testar encaminhamento de triagem (`.gitignore` ignora `.env*` e libera explicitamente `!.env.example`):
  - `YUKO_TRIAGE_WEBHOOK_URL`: URL HTTPS opcional para encaminhamento pela Vercel Function `api/triagem.ts`. Quando vazia ou ausente, a API opera no modo `protocol-only` (validação local no servidor sem chamadas externas). Nunca versione segredos reais no repositório.

## Comandos Locais

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento local
npm run dev

# Verificação de tipos e lint
npm run typecheck
npx tsc -p tests/e2e/tsconfig.json --noEmit
npm run lint

# Build estático de produção (gera ./dist/)
npm run build

# Pré-visualização do build de produção
npm run preview

# Suíte E2E completa (contra ./dist/)
npx playwright test
```

## Deploy no GitHub & Vercel

1. **GitHub**: versionar o repositório completo (`astro.config.mjs`, `package.json`, `LICENSE`, `.env.example`, `vercel.json`, `api/`, `src/`, `public/`, `tests/`, `docs/`, `.github/`).
2. **Vercel**: importar o repositório com framework **Astro**, build command `npm run build` e output directory `dist`. O arquivo `vercel.json` assegura `cleanUrls: true`, `trailingSlash: true`, rewrite `/api/triagem/` → `/api/triagem`, `Cache-Control: no-store` em `/api/*`, CSP e cabeçalhos de segurança consistentes com `trailingSlash: 'always'` (`/`, `/extensoes/`, `/ciclo/`, `/governanca/`, `/manual/`). Configure `YUKO_TRIAGE_WEBHOOK_URL` apenas nas Environment Variables do painel da Vercel caso deseje ativar o modo `forwarded`.
