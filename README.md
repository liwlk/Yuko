# Yuko — Portal Oficial (v1.0)

Portal oficial da **Yuko**, comunidade brasileira, laboratório independente de construção digital e **hub de projetos associados** (incluindo a **DK Dimos** como projeto associado de referência).

Alinhado ao [Manual Institucional da Yuko — v1.0](./docs/manual-institucional-yuko-v1.md) e estruturado a partir do [Relatório de Reformulação do Site](./docs/relatorio-reformulacao-site-v1.md).

## Stack & Arquitetura

- **Build & Rotas:** Astro 7 (`output: 'static'`, `trailingSlash: 'always'`, `@astrojs/sitemap`)
- **Ilhas Interativas:** React 19 + TypeScript estrito
- **Estilo & Identidade:** Tailwind CSS v4 + design tokens M3 Expressive com padrão **Monocromático Oslo** (`#fafafa` / `#0e1012` / `#111315`) e tipografia self-hosted (`Fraunces`, `DM Sans`, `JetBrains Mono`)
- **Motion & Scroll:** GSAP (`ScrollTrigger`), Lenis e Motion respeitando `prefers-reduced-motion` e `[data-motion="calm"]`
- **Qualidade & CI:** `astro check`, `tsc --noEmit`, ESLint 10 (`--max-warnings=0`), Playwright + `@axe-core/playwright` (`.github/workflows/ci.yml`)
- **Deploy:** Vercel (100% estático, redirects `308` de `/ciclo/` → `/projetos/` e `/governanca/` → `/manual/#regras`, CSP estrito)
- **Licença:** **MIT** (`LICENSE` na raiz)

## Rotas Principais

- **`/`** — Visão geral da comunidade, modelo de hub (Yuko × DK Dimos), Regra `70/30`, sprints em 5 passos, escopos em foco e FAQ.
- **`/projetos/`** — Catálogo interativo (`Todos | Open Source | Sprints | Associados`) destacando projetos reais, o **Yuko Sprint Kit (`Sprint #01`)** e a **DK Dimos** com selo `Projeto Associado`.
- **`/sprint-kit/`** — Ferramenta 100% client-side para abrir sprints de 7 a 14 dias: gerador de post para `#mural-de-ideias` e GitHub Issue, detector local **Zero Segredos** e templates **MIT** (`README.md`, `LICENSE`, `.env.example`, `SECURITY.md`).
- **`/extensoes/`** — Pilares **Yukon / Oslo / Verona**, as **6 extensões** (`Place`, `Dev`, `Inline`, `Make`, `Work`, `Field`), estratégia *Hub, não Ilha* e arquitetura do Discord.
- **`/manual/`** — Síntese do Manual Institucional v1.0, quadro de controle, linhagem, modelo de hub, regras de MIT/segurança/LGPD e glossário filtrável.
- **`/404.html`** — Página de erro PT-BR (`noindex, nofollow`).

## Estrutura de Pastas

```text
Yuko/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── proposta-sprint.yml       # Proposta de sprint curta (Yuko Work)
│   │   └── projeto-associado.yml     # Solicitação de associação (Yuko Field)
│   └── workflows/ci.yml              # Typecheck, lint, build e Playwright E2E
├── docs/
│   ├── manual-institucional-yuko-v1.md
│   └── relatorio-reformulacao-site-v1.md
├── public/assets/
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   └── og-yuko.png                   # Open Graph 1200x630 (Oslo monocromático)
├── scripts/verify-live.mjs           # Auditoria pós-deploy em produção
├── src/
│   ├── components/
│   │   ├── Footer.astro
│   │   ├── GlossaryExplorer.tsx
│   │   ├── HeroSculpture.tsx
│   │   ├── ProjectHubGrid.tsx        # Catálogo filtrável do Hub
│   │   ├── SplitButton.tsx
│   │   ├── SprintKitBuilder.tsx      # Gerador client-side do Yuko Sprint Kit
│   │   ├── ThemeControls.tsx
│   │   ├── TopBar.astro
│   │   ├── YukoCycleStage.tsx        # Ciclo interativo de 5 passos (Yuko Work)
│   │   └── YukoMark.astro
│   ├── data/
│   │   ├── core.ts                   # Links oficiais (Discord/GitHub), nav e sementes
│   │   ├── home.ts                   # Hero, espaço/hub, 70/30, sprints e FAQ
│   │   ├── pages.ts                  # Extensões, Discord, estratégia, manual e glossário
│   │   ├── projects.ts               # Catálogo real do hub (DK Dimos, Portal Yuko, Sprint #01)
│   │   └── yuko.ts                   # Barrel export
│   ├── layouts/BaseLayout.astro
│   ├── lib/
│   │   └── sprint-kit.ts             # Lógica pura, detector Zero Segredos e templates MIT
│   ├── pages/                        # index, projetos, sprint-kit, extensoes, manual, 404, robots.txt
│   ├── scripts/                      # lenis-manager, scroll-choreography, theme-favicon
│   └── styles/                       # global, tokens, shell, sections-home, sections-subpages, sprint-kit
├── tests/e2e/                        # Suíte Playwright + Axe (inclui sprint-kit.spec.ts)
├── LICENSE                           # MIT
└── vercel.json                       # Redirects 308, cache e CSP estrito
```

## Comandos Locais

```bash
npm install
npm run dev
npm run typecheck
npx tsc -p tests/e2e/tsconfig.json --noEmit
npm run lint
npm run build
npm run preview
npx playwright test
```

## Links Oficiais

- **Discord:** https://discord.gg/a3kSmBDxp3
- **GitHub:** https://github.com/liwlk/Yuko
- **Produção:** https://yuko-one.vercel.app
