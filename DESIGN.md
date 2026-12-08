# Yuko Institucional — Material You 3 Expressive Design System (v2.0)

Sistema de design e arquitetura frontend da **Yuko**, alinhado ao **Manual Institucional da Yuko — v1.0** e ao **Termo de Prestação de Serviços e Política Comercial — v1.0**, desenvolvido sobre **Node.js + Astro + React 19 + TypeScript + Tailwind CSS v4 + GSAP (`ScrollTrigger`) + Lenis + ESLint + Playwright**. O padrão visual oficial adota **Monocromático Oslo** (`oslo`, `#fafafa` / `#0e1012`) com tipografia self-hosted (`Fraunces`, `DM Sans` e `JetBrains Mono`), alto contraste WCAG 2.2 AA e abertura instantânea sem tela de splash (`SiteIntro`).

## Arquitetura Multi-Rota (`trailingSlash: 'always'`)

- **`/` (`src/pages/index.astro`)**:
  - **Hero**: proposta de parceria assistida com respaldo coletivo (`§1.3` em implantação gradual), emblema `<YukoMark />`, escultura vetorial `HeroSculpture` (4 pétalas + 3 nós nomeados: `Executor`, `2+ Revisores`, `Repositório & Suporte`) e `SplitButton` acessível direcionando para `#simulador`.
  - **`#atuacao`**: paridade visual e estrutural entre Microempresas e Desenvolvedores (2 CTAs por card).
  - **`#continuidade`**: palco **`Como protegemos a continuidade de cada projeto`** (`YukoContinuityStage.tsx`, contido em `<= 100vh`) com 4 marcos e atalho permanente para `/ciclo/#papeis` (sem `data-stage-lens`).
  - **`#pilares`**: 3 cards unificados com glossários em PT-BR integrados.
  - **`#simulador`**: `YukoOrderSimulator.tsx` (`client:visible`) com estritamente 2 abas (`Microempresa | Desenvolvedor`), grupos visíveis (`Papel na rede`, `Alcance`, `Momento`, `Dados & LGPD`), medidor adimensional `Piso ↔ Teto` (`Nível 1–4`, sem valores em R$), enquadramento comercial no **Termo v1.0** (`Assinatura Mensal` / `Termo Aditivo` + titularidade e `Desligamento Assistido sem vendor lock-in`), 3 campos locais opcionais com guarda anti-PII (`§13.2–13.3`), prévia `<pre>` sanitizada, download `.txt` via `Blob`, cópia e guia de recepção em `Canais Institucionais e Gerais` no Discord + `Yuko Field` (`§8.1`, sem SLA fixo publicado).
  - **`#duvidas`**: 7 itens `<details>`/`<summary>` semânticos cobrindo perguntas frequentes (`P1–P9`).
  - **`#manual`** e **Monument Footer** (`variant="monument"`).
- **`/extensoes/` (`src/pages/extensoes.astro` · Extensões & Rede)**: `#fundamentos` dividido em 3 subblocos com título (`Pilares da Marca`, `Diretrizes Visuais & Marca Monocromática` e `Trajetória Histórica de Maturação NYX → Expliance → Yuko`), `#extensoes` (6 extensões canônicas em implantação gradual), `#frentes` (6 frentes internas), `#discord` (`Canais Institucionais e Gerais`, `Canais de Conhecimento Técnico`, `Canais Temporários de Projetos Ativos` e conduta voluntária) e rodapé compacto.
- **`/ciclo/` (`src/pages/ciclo.astro`)**: `#etapas` (6 etapas sem dupla numeração `1.`–`6.`, destaque tonal apenas nas etapas 04 e 06), `#triagem` (seção própria com filtros de viabilidade e critérios de priorização incluindo `Nível de Criticidade Operacional` e transparência de recusa/sem SLA), `#registro` (ficha oficial em issue proibindo combinado apenas verbal), `#papeis` (subseções separadas para `Papéis na Entrega` e `Protocolos de Continuidade` com regra de `5 dias úteis` / `mais de 5 dias úteis`), `#modelo-comercial` (4 cards do **Termo v1.0**) e rodapé compacto.
- **`/governanca/` (`src/pages/governanca.astro`)**: `#arquitetura` (DoD completo com `chore` e auditoria automatizada de dependências + 4 cards `STACK_ITEMS` sem lock-in), `#seguranca` (seção autônoma e uniforme cobrindo SQLi/XSS, HTTPS/Argon2/`.env.example` e auditoria automatizada pré-encerramento), `#privacidade` (dedicada exclusivamente à LGPD e Regra de Ouro), `#etica` (seção própria para `Mediação de Conflitos em 3 Passos` e `Autonomia sem Vínculo`) e rodapé compacto.
- **`/manual/` (`src/pages/manual.astro`)**: `#quadro` usando `<dl class="control-dl">` semântico (sem `<table>` e sem overflow horizontal em mobile), `#origem` (ressalvas jurídicas, linhagem `NYX → Expliance → Yuko`, implantação gradual e resumo do `Termo v1.0`) e `#glossario` (`<GlossaryExplorer client:visible />` com `<label>` visível, chips de categoria, botão limpar `×`, região `aria-live="polite"` e span completo para resultado único).
- **`/404.html` (`src/pages/404.astro`)**: página de erro em PT-BR com `noindex, nofollow` e omissão de `canonical`/`og:url`.

## Camada de Dados & Estilos

- **Módulos de Dados (`src/data/`)**: `core.ts` (constantes globais, sementes, `NAV_ITEMS`), `home.ts` (Home), `simulator.ts` (matriz adimensional e `Termo v1.0`), `pages.ts` (subpáginas e glossário categorizado) e `yuko.ts` (barrel `export *`).
- **Camadas de Estilo (`src/styles/`)**: `global.css` importa em ordem `tokens.css`, `shell.css`, `sections-home.css` e `sections-subpages.css`. Tokens garantem `--md-outline-ui` (`>= 3.0:1`), contraste de trilha do simulador (`>= 3.5:1`) e tipografia self-hosted em todas as rotas.

## Temas, Acessibilidade & Qualidade

- **5 Sementes × 2 Polaridades × 2 Movimentos**: padrão `oslo` (`light`, `expressive`, `theme-color` `#fafafa`), mais `terracota`, `botanico`, `oceanico` e `ameixa` no popover `Aparência` (alvos `>= 40px`), persistidos em `localStorage` (`yuko_seed`, `yuko_mode`, `yuko_motion`) com fallback seguro para valores corrompidos e sincronização dinâmica de favicon SVG.
- **Landmarks & Navegação**: `#inicio-pagina` (`aria-hidden="true"`), `.skip-link[href="#conteudo"]`, `<main id="conteudo" tabindex="-1">`, hidratação preguiçosa (`client:visible`) abaixo da dobra e conformidade validada via `astro check`, `tsc --noEmit`, ESLint 10, Playwright + `@axe-core/playwright` e auditoria estática `CONF-01..08`.
