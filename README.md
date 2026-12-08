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
  - `npm run typecheck` (`astro check && tsc --noEmit`)
  - `npm run lint` (`eslint.config.mjs` com ESLint 10, `typescript-eslint`, `eslint-plugin-astro`, `eslint-plugin-jsx-a11y-x`, `eslint-plugin-react-hooks`)
  - **Playwright + `@axe-core/playwright`** (`playwright.config.ts`, `tests/e2e/`)
  - **CI**: `.github/workflows/ci.yml`
- **Deploy**: Configurado para **GitHub** e **Vercel** (`vercel.json` com `cleanUrls: true`, `trailingSlash: true`, cache imutável para `/_astro/*`, CSP e cabeçalhos de segurança)

## Rotas e Estrutura do Projeto

```text
Yuko/
├── .github/workflows/
│   └── ci.yml                       # Pipeline de verificação (typecheck, lint, build, E2E)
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
│   │   ├── HeroSculpture.tsx        # Ilha React/GSAP para coreografia do Hero SVG (4 pétalas + 3 nós)
│   │   ├── SplitButton.tsx          # Split button acessível para atalhos rápidos
│   │   ├── ThemeControls.tsx        # Seletor Aparência (5 sementes, Claro/Escuro, Expressivas/Suaves)
│   │   ├── TopBar.astro             # Barra superior flutuante e navegação mobile
│   │   ├── YukoContinuityStage.tsx  # Palco de continuidade (#continuidade)
│   │   ├── YukoMark.astro           # Emblema vetorial inline oficial da Yuko
│   │   └── YukoOrderSimulator.tsx   # Simulador de pedidos (Microempresa | Desenvolvedor, Termo v1.0)
│   ├── data/
│   │   ├── core.ts                  # Constantes globais, sementes, navegação e URLs oficiais
│   │   ├── home.ts                  # Dados da página inicial (Hero, Públicos, Pilares, Dúvidas)
│   │   ├── pages.ts                 # Dados das subpáginas e glossário categorizado
│   │   ├── simulator.ts             # Matriz adimensional de complexidade e perfis do simulador
│   │   └── yuko.ts                  # Barrel tipado unificando core, home, simulator e pages
│   ├── layouts/
│   │   └── BaseLayout.astro         # Shell compartilhado, ClientRouter, SEO/JSON-LD, Lenis e Footer
│   ├── pages/
│   │   ├── index.astro              # / — Visão Geral, Hero, Continuidade, Simulador e Dúvidas
│   │   ├── extensoes.astro          # /extensoes/ — Extensões & Rede (Fundamentos, 6 Extensões, 6 Frentes, Discord)
│   │   ├── ciclo.astro              # /ciclo/ — Ciclo (#etapas, #triagem, #registro, #papeis, #modelo-comercial)
│   │   ├── governanca.astro         # /governanca/ — Qualidade & LGPD (#arquitetura, #seguranca, #privacidade, #etica)
│   │   ├── manual.astro             # /manual/ — Quadro (<dl>), Origem/Termo v1.0 e Glossário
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
│   └── e2e/                         # Suíte E2E Playwright (Tiers 1–5 (60 testes)) e auditoria CONF-01..08
├── astro.config.mjs
├── eslint.config.mjs
├── playwright.config.ts
├── tsconfig.json
└── vercel.json
```

## Comandos Locais

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento local
npm run dev

# Verificação de tipos e lint
npm run typecheck
npm run lint

# Build estático de produção (gera ./dist/)
npm run build

# Pré-visualização do build de produção
npm run preview

# Suíte E2E completa (contra ./dist/)
npx playwright test
```

## Deploy no GitHub & Vercel

1. **GitHub**: versionar o repositório completo (`astro.config.mjs`, `package.json`, `vercel.json`, `src/`, `public/`, `tests/`, `.github/`).
2. **Vercel**: importar o repositório com framework **Astro**, build command `npm run build` e output directory `dist`. O arquivo `vercel.json` assegura `cleanUrls: true`, `trailingSlash: true`, CSP e cabeçalhos de segurança consistentes com `trailingSlash: 'always'` (`/`, `/extensoes/`, `/ciclo/`, `/governanca/`, `/manual/`).
