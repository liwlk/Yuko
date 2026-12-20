# Relatório de Reformulação do Site da Yuko — v1.0

**Data:** 20 de dezembro de 2026
**Referência principal:** [Manual Institucional da Yuko — v1.0](./manual-institucional-yuko-v1.md)
**Repositório-alvo:** `liwlk/Yuko` (`yuko-one.vercel.app`)
**Objetivo:** Transformar o site atual (estruturado para intermediação B2B de microempresas) no **portal oficial da nova Yuko v1.0** — comunidade brasileira, laboratório de construção digital e hub de projetos associados (incluindo a **DK Dimos** como projeto associado de referência).

---

## 1. Diagnóstico do Estado Atual (O que sai vs. o que fica)

A base técnica do repositório é sólida e será **integralmente preservada**: Astro 7, React 19, TypeScript estrito, Tailwind CSS v4, tipografia self-hosted (`Fraunces`, `DM Sans`, `JetBrains Mono`), tokens M3 Expressive com padrão **Monocromático Oslo**, acessibilidade WCAG 2.2 AA, ESLint 10, Playwright + `@axe-core/playwright`, licença **MIT** e deploy Vercel.

O que precisa ser **substituído** é a camada editorial, de dados, de fluxos e de componentes ligados à premissa descartada (prospecção comercial, Termo v1.0, assinatura mensal, triagem de microempresa).

| Camada | Situação Atual (descartada) | Decisão na Reformulação v1.0 |
|---|---|---|
| **Posicionamento** | "Comunidade Técnica & Entrega Assistida para Microempresas" | **Comunidade, Laboratório de Construção Digital & Hub de Projetos** |
| **CTA Principal** | `#simulador` (gerar orçamento/resumo para microempresa) | **Entrar no Discord** (`discord.gg/a3kSmBDxp3`) + **Ver Projetos / GitHub** |
| **Modelo Comercial** | `Termo v1.0`, `Assinatura Mensal`, `Termo Aditivo`, `Piso ↔ Teto`, `Anexo I` | **Removido da Yuko.** Contexto comercial B2B migra exclusivamente para o cartão de projeto associado da **DK Dimos**. |
| **Recepção Serverless** | `api/triagem.ts`, `src/lib/triage-validation.ts`, `YUKO_TRIAGE_WEBHOOK_URL` | **Descontinuado na Yuko** (sem necessidade de backend para formulário de cliente). |
| **Autodiagnóstico LGPD** | `GovernanceChecklist.tsx` (voltado a empresas/controladoras) | **Removido do fluxo principal** (regras de privacidade viram seção enxuta no Manifesto). |
| **Identidade Visual** | Oslo monocromático + `YukoMark.astro` (emblema não oficializado no manual antigo) | **Preservado e oficializado:** Oslo como padrão + emblema oficial em avatar/favicon/selos. |
| **Licença & Qualidade** | `LICENSE` (MIT), CI, Playwright, Axe, ESLint, `ThemeControls` | **Mantidos e adaptados** para os novos fluxos e rotas. |

---

## 2. Nova Arquitetura de Rotas (`trailingSlash: 'always'`)

```mermaid
flowchart TD
    HOME["/ (Início · Hub Yuko)"]
    EXT["/extensoes/ (6 Extensões & Presença)"]
    PRO["/projetos/ (Lab, Sprints & Associados)"]
    MAN["/manual/ (Manual v1.0, Regras & Origem)"]
    ERR["/404.html (Erro PT-BR)"]

    HOME --> EXT
    HOME --> PRO
    HOME --> MAN
    HOME --> DISCORD["Discord (Externo)"]
    HOME --> GH["GitHub MIT (Externo)"]
    PRO --> DK["DK Dimos (Projeto Associado)"]
```

### Mapa de Rotas (de 5 páginas B2B para 4 páginas enxutas + 404)

| Rota Antiga | Nova Rota | Papel na Yuko v1.0 |
|---|---|---|
| `/` | **`/`** (`index.astro`) | **Portal Central:** Hero (Yukon/Oslo + emblema + CTAs Discord/GitHub), *O que acontece na Yuko* (Convivência + Lab + Hub), *Regra 70/30*, destaque de **Projetos & DK Dimos**, resumo das **6 Extensões** e FAQ direto. |
| `/extensoes/` | **`/extensoes/`** (`extensoes.astro`) | **Ecossistema & Extensões:** As 6 extensões (`Place`, `Dev`, `Inline`, `Make`, `Work`, `Field`), frentes de foco atual (**IA, Dev, Redes Sociais, Gaming/Discord BR**), arquitetura do servidor Discord e estratégia *Hub, não Ilha*. |
| `/ciclo/` | **`/projetos/`** (`projetos.astro`) | **Hub de Projetos & Sprints:** Vitrine dividida em **(1) Em build / Sprints abertas (`Yuko Work`)**, **(2) Artefatos & Templates MIT** e **(3) Projetos Associados** (cartão dedicado para a **DK Dimos** — sites e infraestrutura digital para microempresas — com autonomia claramente indicada), além do fluxo leve em **5 passos** de criação coletiva. *(Redirecionar `/ciclo/` → `/projetos/` no `vercel.json`.)* |
| `/governanca/` | *(incorporada em `/manual/`)* | Regras essenciais de licença MIT, zero segredos, dados sintéticos (LGPD) e convivência enxuta entram direto em `/manual/#regras`. *(Redirecionar `/governanca/` → `/manual/#regras` no `vercel.json`.)* |
| `/manual/` | **`/manual/`** (`manual.astro`) | **Manual v1.0 & Manifesto:** Síntese fiel do `Manual Institucional da Yuko — v1.0`, quadro de controle (`<dl>`), pilares **Yukon / Oslo / Verona**, trajetória (`Guildas/E-Sports → NYX → Expliance → Yuko`), regras de conduta/segurança/MIT e glossário interativo enxuto (`GlossaryExplorer`). |
| `/404.html` | **`/404.html`** (`404.astro`) | Mantida em PT-BR com `noindex, nofollow` e atalhos para `/`, `/projetos/` e Discord. |

### Navegação Superior (`NAV_ITEMS` em `src/data/core.ts`)
1. `Início` (`/`)
2. `Projetos` (`/projetos/`)
3. `Extensões` (`/extensoes/`)
4. `Manual v1.0` (`/manual/`)
5. Botão de ação à direita: **`Entrar no Discord ↗`** (substitui o fluxo de simulador).

---

## 3. Mapa Arquivo por Arquivo (Ações no Repositório)

### 3.1 Remover / Descontinuar (resíduos da versão B2B)
- `api/triagem.ts` e `api/tsconfig.json` — remover endpoint serverless de triagem comercial.
- `src/lib/triage-validation.ts` — remover validação de payload de triagem/CPF/RG.
- `src/components/YukoOrderSimulator.tsx` — remover simulador de orçamento de microempresas.
- `src/components/GovernanceChecklist.tsx` e `src/components/governance-checklist.css` — remover autodiagnóstico LGPD corporativo.
- `src/data/simulator.ts` — remover matriz `Piso ↔ Teto` e `Termo v1.0`.
- `src/pages/ciclo.astro` e `src/pages/governanca.astro` — substituir por `/projetos/` + redirecionamentos `308` em `vercel.json`.
- `.github/ISSUE_TEMPLATE/triagem-microempresa.yml` e `.github/ISSUE_TEMPLATE/ingresso-desenvolvedor.yml` — substituir por **`proposta-sprint.yml`** e **`projeto-associado.yml`**.
- `docs/operacao/kit-conversao-simulador.md`, `docs/operacao/template-anexo-i-termo-v1.md` e `PENDENCIAS.md` (P1–P12 B2B) — remover ou substituir por README operacional enxuto de Sprints.
- `docs/revisao/` — remover inventários editoriais antigos da versão B2B (ou limpar totalmente para evitar confusão de contexto).
- `.env.example` — remover `YUKO_TRIAGE_WEBHOOK_URL` (nenhuma variável obrigatória na nova versão estática).

### 3.2 Preservar Intactos (ou ajustes mínimos)
- `astro.config.mjs`, `tsconfig.json`, `eslint.config.mjs`, `playwright.config.ts`, `LICENSE` (MIT).
- `src/styles/tokens.css`, `src/styles/shell.css` (Oslo padrão + sementes opcionais).
- `src/components/YukoMark.astro`, `src/components/TopBar.astro`, `src/components/ThemeControls.tsx`, `src/components/SplitButton.tsx`.
- `src/scripts/lenis-manager.ts`, `src/scripts/scroll-choreography.ts`, `src/scripts/theme-favicon.ts`.
- `public/assets/favicon.svg`, `public/assets/apple-touch-icon.png`, `public/favicon.ico`.

### 3.3 Refatorar / Reescrever
- **`package.json`:** ajustar `version` para `"1.0.0"` e `description` para refletir o hub/comunidade (removendo menções a *Material You B2B*).
- **`vercel.json`:** remover rewrite `/api/triagem/` e adicionar redirecionamentos permanentes (`308`) de `/ciclo/` → `/projetos/` e `/governanca/` → `/manual/#regras`, mantendo CSP estrito e cabeçalhos de segurança.
- **`src/data/core.ts`:** atualizar `DEFAULT_DESCRIPTION`, `NAV_ITEMS`, `SPLIT_SHORTCUTS`, adicionar `GITHUB_ORG_URL` e constantes sociais oficiais.
- **`src/data/home.ts`:** novo Hero, 3 pilares da comunidade (`Convivência`, `Laboratório`, `Hub`), bloco `Regra 70/30`, vitrine resumida de projetos/DK Dimos e FAQ real (5–6 perguntas objetivas sobre como participar, propor sprint e associar projeto).
- **`src/data/pages.ts`:** novos dados para as **6 extensões**, estrutura do **Discord**, **projetos abertos / templates / associados** (`DK Dimos`), **5 passos de sprint**, regras essenciais (MIT, zero segredos, dados sintéticos, conduta) e glossário enxuto.
- **`src/data/yuko.ts`:** remover export de `simulator.ts` e incluir novo módulo `projects.ts` se desejar separar o catálogo.
- **`src/layouts/BaseLayout.astro`:** atualizar JSON-LD (`Organization` / `Community`, remover metadados de prestação de serviços) e tags OG/Twitter.
- **`src/components/HeroSculpture.tsx`:** atualizar rótulos dos 3 nós da escultura vetorial (de `Executor / 2+ Revisores / Repositório & Suporte` para **`Comunidade / Laboratório / Hub`** ou **`Place / Lab / Projetos`**).
- **`src/components/YukoContinuityStage.tsx`** → renomear/adaptar para **`YukoCycleStage.tsx`**: palco interativo compacto mostrando o **ciclo de 5 passos de uma Sprint** (`Ideia → Grupo Rápido → Build Curto → Revisão Leve → Publicação`).
- **`src/components/GlossaryExplorer.tsx`:** manter a busca acessível e filtrar o novo glossário (ex.: `Builder`, `Build in Public`, `Extensões`, `Hub de Projetos`, `Projeto Associado`, `Sprint`, `Yuko`).
- **`src/components/Footer.astro`:** atualizar links, remover menção ao `Termo v1.0` e destacar **Discord**, **GitHub (MIT)**, **Manual v1.0** e **Projetos Associados**.
- **`src/pages/index.astro`, `extensoes.astro`, `manual.astro`, `404.astro`:** reescrever copy e seções conforme a seção 2 acima.
- **`src/styles/sections-home.css` e `src/styles/sections-subpages.css`:** limpar estilos mortos do simulador/checklist e adicionar estilos para cartões do Hub, filtro simples de projetos e barra visual `70/30`.
- **`public/assets/og-yuko-v2.png` → `public/assets/og-yuko.png`:** regenerar imagem Open Graph (1200×630, estilo Oslo monocromático) com o novo título: *"Yuko — Comunidade, Laboratório Digital & Hub de Projetos"*.
- **`README.md` e `DESIGN.md`:** reescrever integralmente alinhados à v1.0.

### 3.4 Criar (Novos Arquivos)
- **`src/data/projects.ts`:** catálogo tipado e fácil de editar para projetos do hub com `category: 'sprint' | 'open-source' | 'associado'`, `status: 'em-build' | 'ativo' | 'publicado' | 'ideia'`, `extension` (`Place | Dev | Inline | Make | Work | Field`), `license`, `links`, `summary`. Já entra populado com:
  - **DK Dimos** (`category: 'associado'`, `status: 'ativo'`, *"Formulação de sites e infraestrutura digital de alta performance para microempresas. Operação e contratos próprios."*)
  - **Site Portal Yuko** (`category: 'open-source'`, `status: 'ativo'`, `extension: 'Dev'`, `MIT`)
  - Espaço reservado transparente para a **Sprint #01** (`category: 'sprint'`, `status: 'ideia'`, link para `#mural-de-ideias` no Discord — sem inventar projetos falsos!).
- **`src/components/ProjectHubGrid.tsx`:** ilha React leve (`client:visible`) com filtros em chips (`Todos | Sprints | Open Source | Associados`), busca opcional e badge claro indicando projetos **Associados** (autonomia própria) vs. **Comunitários MIT**.
- **`src/pages/projetos.astro`:** nova página do Hub reunindo `<ProjectHubGrid />`, o fluxo de 5 passos das sprints e como associar um novo projeto.
- **`.github/ISSUE_TEMPLATE/proposta-sprint.yml`** e **`.github/ISSUE_TEMPLATE/projeto-associado.yml`**.

---

## 4. Diretrizes de Copy & SEO (Resumo Prático)

- **`<title>` da Home:** `Yuko — Comunidade, Laboratório Digital & Hub de Projetos`
- **Meta Description:** `Comunidade brasileira e laboratório independente de construção digital. Desenvolvedores, IA, design, jogos e projetos associados como a DK Dimos.`
- **Tom:** direto, horizontal, sem promessas irreais, sem números inventados e sem linguagem de consultoria B2B.
- **Destaque claro para a DK Dimos:** sempre identificada com selo **`Projeto Associado`** e nota explícita de que possui operação, atendimento e contratos próprios.
- **Anti-invenção:** não listar projetos falsos, métricas de membros fictícias ou depoimentos simulados.

---

## 5. Adaptação da Suíte de Testes (Playwright + CI)

1. Remover `tests/e2e/simulator-reception.spec.ts` (cobria `/api/triagem/` e `YukoOrderSimulator`).
2. Atualizar `navigation-a11y-matrix.spec.ts` para as 4 rotas (`/`, `/projetos/`, `/extensoes/`, `/manual/`) + `404`.
3. Atualizar `home-hero-continuity-faq.spec.ts` para validar Hero, CTAs Discord/GitHub, barra `70/30`, palco de Sprint e novo FAQ.
4. Atualizar `subpages-glossary.spec.ts` para validar **6 extensões**, **ProjectHubGrid** (filtro de `Associados` exibindo `DK Dimos`) e novo glossário.
5. Atualizar `journeys-and-conformity.spec.ts` com novas regras de conformidade textual:
   - Garantir **ausência** de termos descartados (`Termo v1.0`, `Assinatura Mensal`, `Piso ↔ Teto`, `Anexo I`, `Alta Cúpula`, `/api/triagem`).
   - Garantir **presença** das 6 extensões, licença MIT, link do Discord e separação clara da `DK Dimos` como projeto associado.
6. Manter `theme-appearance-contrast.spec.ts` e `infra-seo-assets.spec.ts` (atualizando nome da imagem OG e redirecionamentos `/ciclo/` e `/governanca/`).
7. Verificar `npm run typecheck`, `npm run lint`, `npm run build` e `npx playwright test` verdes antes de publicar.

---

## 6. Ordem Recomendada de Execução

1. **Etapa 1 — Limpeza estrutural:** remover arquivos B2B (`api/`, `triage-validation`, simulador, checklist, docs antigos) e configurar redirects em `vercel.json`.
2. **Etapa 2 — Camada de dados v1.0:** reescrever `core.ts`, `home.ts`, `pages.ts`, `yuko.ts` e criar `projects.ts` (com `DK Dimos` e `Site Portal Yuko`).
3. **Etapa 3 — Componentes & Páginas:** adaptar `HeroSculpture`, `YukoCycleStage`, `GlossaryExplorer`, `Footer`, criar `ProjectHubGrid` e `projetos.astro`, reescrever `index.astro`, `extensoes.astro`, `manual.astro` e `404.astro`.
4. **Etapa 4 — Assets, SEO & Docs:** regenerar `og-yuko.png`, atualizar `BaseLayout.astro`, `package.json`, `README.md`, `DESIGN.md` e templates de Issue.
5. **Etapa 5 — Testes & Deploy:** atualizar testes E2E, validar `typecheck` + `lint` + `build` + `playwright`, publicar na `main` (deploy automático Vercel) e conferir `verify-live`.

---

*Relatório elaborado em alinhamento com o Manual Institucional da Yuko — v1.0 (20/12/2026).*
