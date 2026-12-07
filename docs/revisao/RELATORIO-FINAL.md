# Relatório Final — Revisão Textual, Linguística e Explicativa (Yuko)

## 1. Resumo executivo

A revisão textual das páginas públicas do site da Yuko (`/`, `/extensoes/`, `/ciclo/`, `/governanca/`) e do simulador (`YukoOrderSimulator`) foi executada em quatro fases com subagentes paralelos (`SA-1` a `SA-4`) e dois revisores independentes (`REV-1` e `REV-2`), sem alterar estrutura HTML, CSS, JavaScript, rotas, rótulos de navegação ou a página `/manual/`. Foram removidas afirmações absolutas sem lastro no Manual Institucional v1.0 (como *"Zero abandono"*, *"Suporte garantido"*, *"Proteção contra invasões"*, *"sem perda"*, *"Blindagem"*, *"Sem taxas ocultas"* e *"4+ pessoas"*), incorporando o estágio de implantação gradual (§1.3), a regra dos 5 dias úteis com revogação de acessos (§7.4), a triagem e possibilidade de recusa com orientação (§8.1/§10.1), a responsabilidade profissional individual sem vínculo (§1.2/§13.4) e o enquadramento de LGPD com ressalva de não substituição de assessoria jurídica (§13.3). Itens dependentes de decisão institucional (`P1–P12`) receberam redação neutra e estão registrados em [`PENDENCIAS.md`](../../PENDENCIAS.md). Melhorias que exigiriam mudança de layout, atributos de acessibilidade ou novas seções foram apenas reportadas em [`FORA-DE-ESCOPO.md`](./FORA-DE-ESCOPO.md).

> **Nota de fonte (rodada inicial):** O PDF original no Google Drive não estava acessível no ambiente da rodada inicial; utilizaram-se as referências normativas do briefing da revisão (§1.2, §1.3, §7.3, §7.4, §8.1, §8.4, §8.6, §9, §10.1, §10.3, §10.5, §13.3, §13.4) em conjunto com o conteúdo derivado do Manual v1.0 já publicado no repositório. Ver o **Adendo de Consolidação** na Seção 9 para a conciliação definitiva com ambos os PDFs oficiais no Google Drive.

---

## 2. Tabela de achados (Seção 5 × Status)

| Item do diagnóstico | Localização confirmada | Status | Tratamento aplicado |
|---|---|---|---|
| `"Zero abandono"` / `"sem perda"` | `yuko.ts` (`HERO_METRICS[2]`, `CONTINUITY_STAGES[3]`) e `YukoOrderSimulator.tsx` | **Corrigido** | Substituído por `"5 dias úteis · Troca assistida se houver ausência"` e regra dos 5 dias úteis com registro de vacância e revogação de acessos (§7.4). |
| `"Suporte garantido"` / `"garantia contra abandono"` | `index.astro`, `ciclo.astro`, `yuko.ts` (`HERO_METRICS`, `CONTINUITY_STAGES`, `HOME_PILLARS`), `Footer.astro` | **Corrigido (neutro P3)** | Substituído por `"responsável de suporte nomeado pelo período combinado"`. |
| `"Blindagem"` (aba do palco) | `yuko.ts` (`CONTINUITY_LENS_LABELS.blindagem`) | **Corrigido** | Rótulo visível alterado para `"Respaldo"` (mantendo chave interna `blindagem` para não alterar DOM/CSS). |
| `"Proteção contra invasões"` | `yuko.ts` (`HOME_PILLARS[2]`, `SECURITY_CARDS[0]`), `governanca.astro` | **Corrigido** | Substituído por revisão de segurança por 2+ pares, validação de entradas em formulários/rotas e verificação de dependências (§8.4, §10.5). |
| `"Segurança & LGPD"` (promessa excessiva / assessoria) | `yuko.ts` (`HOME_PILLARS[2]`, `LGPD_ITEMS`, `SIMULATOR_SOLUTIONS['casa-em-ordem']`), `governanca.astro` | **Corrigido** | Explicita projeto pensado para a LGPD (coleta mínima, dados sintéticos em testes, direitos dos titulares, microempresa controladora e dev operador) e ressalva expressa de que **não substitui assessoria jurídica** (§1.2). |
| `"Rede 4+ pessoas"` / `"4+ membros"` × `"2+ revisores"` | `YukoOrderSimulator.tsx` (l. 331, 786) | **Corrigido (P12)** | Substituído por `"1 + 2 pares"` na interface e `"Rede do ciclo: executor, 2+ revisores independentes e responsável de suporte"` na ficha copiada. |
| `"Sem taxas ocultas"` / `"Piso · Nível N · Teto"` | `YukoOrderSimulator.tsx` (l. 1124, 998–1002) | **Neutralizado por pendência (P2 máx.)** | Removido `"Sem taxas ocultas · "` (trocado por `"Faixa indicativa · "`); mantido medidor `Piso · Nível N · Teto` com indicação de estimativa indicativa e valores definidos no combinado. |
| Maturidade implícita no hero e rodapé | `index.astro` (`hero-lead`, meta), `extensoes.astro`, `Footer.astro` (`defaultSummary`) | **Corrigido** | Inserida menção expressa à **implantação gradual** sem exigir equipe permanente (§1.3). |
| Distinção `6 etapas` × `6 extensões` × `6 frentes` × `6 categorias` | `index.astro`, `extensoes.astro`, `ciclo.astro`, `yuko.ts`, `YukoOrderSimulator.tsx` | **Corrigido** | Termos unificados conforme `guia-de-termos.md` (`6 extensões da marca`, `6 frentes internas`, `6 etapas do Ciclo`, `6 categorias de pedido`). |
| Lacunas para microempresas e desenvolvedores (triagem/recusa, push, issue, linter, commits semânticos, responsabilidade individual) | `yuko.ts` (`AUDIENCE_CARDS`, `CYCLE_STAGES`, `CONTINUITY_RULES`, `DOD_ITEMS`, `STACK_ITEMS`), `YukoOrderSimulator.tsx` | **Corrigido** | Encaixado nos bullets, cards e registro de ficha dentro dos limites de caracteres. |
| Lacunas estruturais (FAQ, glossário resumido na Home, bloco para devs, `aria-label` do simulador, `"Mola"`, `#topo` vs `#topo-pagina`, `theme-color`, `NAV_ITEMS[1]`) | `BaseLayout.astro`, `ThemeControls.tsx`, `YukoOrderSimulator.tsx`, `yuko.ts`, `manual.astro` | **Fora de escopo** | Apenas relatado em [`FORA-DE-ESCOPO.md`](./FORA-DE-ESCOPO.md), sem alteração no código. |

---

## 3. Antes e depois dos textos mais relevantes (por página)

### Home (`/`) — `src/pages/index.astro`, `src/data/yuko.ts`, `YukoContinuityStage.tsx`, `YukoOrderSimulator.tsx`
- **Meta `description`:** `"A Yuko conecta... com suporte garantido após a entrega."` → `"Comunidade técnica em implantação gradual que une desenvolvedores e microempresas, com revisão por 2+ pares e responsável de suporte pelo período combinado."`
- **`hero-lead`:** `"A Yuko conecta desenvolvedores independentes e microempresas para criar sistemas sob medida, conferidos por mais de um profissional e com suporte garantido após a entrega."` → `"Comunidade técnica em implantação gradual que conecta desenvolvedores independentes e microempresas para criar sistemas sob medida, com 2+ revisores e responsável de suporte nomeado pelo período combinado."`
- **`HERO_METRICS[2]`:** `"Zero abandono / Suporte garantido após a entrega"` → `"5 dias úteis / Troca assistida se houver ausência"`
- **Palco (`CONTINUITY_STAGES` / `YukoContinuityStage`):**
  - Título da seção: `"Por que nenhum projeto fica na mão"` → `"Como preservamos a continuidade"`
  - Aba: `"Blindagem"` → `"Respaldo"`
  - Etapa 04: `"Suporte garantido contra abandono"` / `"assume sem perda"` → `"Suporte e troca em 5 dias úteis"` / `"Há suporte nomeado no período combinado. Após 5 dias úteis sem retorno, registra-se vacância e outro par assume."`
- **Pilares (`HOME_PILLARS`):** removidos `"suporte garantido"` e `"proteção contra invasões"`; adicionados `"Após triagem"`, `"verificação de dependências"`, `"dados sintéticos (fictícios)"` e `"não substitui assessoria jurídica"`.
- **Públicos (`AUDIENCE_CARDS`):** Microempresas agora explícita `"triagem: pedido pode ser recusado com orientação se desproporcional"`, `"chancela coletiva sem vínculo nem responsabilidade solidária e responsabilidade individual"`, `"homologação (aprovação final)"`; Desenvolvedores agora explícita `"Linter (padrão automático) e commits semânticos (histórico)"`, `"dados sintéticos (LGPD)"`, `"Registro em ficha (issue), envio (push) e transferência de contexto"` e `"vacância e revogação dos acessos"` em 5 dias úteis.
- **Simulador (`YukoOrderSimulator`):** `"4+ pessoas"` → `"1 + 2 pares"`; `"Sem taxas ocultas · "` → `"Faixa indicativa · "`; `"veja prazo, faixa e gere sua ficha sem burocracia"` → `"Veja estimativa indicativa e gere sua ficha para triagem"`.

### Extensões (`/extensoes/`) — `src/pages/extensoes.astro` & `src/data/yuko.ts`
- **`hero-lead` e cabeçalhos:** contraste nítido entre **`6 extensões sob a marca Yuko`** (`Yuko Field`, `Dev`, `Make`, `Place`, `Work`, `Inline`, em implantação gradual sem exigir equipe permanente) e **`6 frentes internas`** (disciplinas aplicadas nos projetos); correção adverbial `"Diferentemente das 6 extensões..."`.

### Ciclo (`/ciclo/`) — `src/pages/ciclo.astro` & `src/data/yuko.ts`
- **`hero-lead` e `#papeis`:** `"suporte garantido"` e `"garantia contra abandono"` → `"responsável de suporte nomeado pelo período combinado"` e `"regra de continuidade"`.
- **6 etapas (`CYCLE_STAGES`):** inclusão de recusa/repriorização com orientação na etapa 1, explicação em linha de `combinado (escopo escrito)`, `critérios de aceitação`, `ficha de acompanhamento (issue de registro)`, `linter`, `commits semânticos`, `ambiente de testes (staging)`, `dados sintéticos (fictícios)` e `homologação (aprovação final pela microempresa)`.
- **Continuidade (`CONTINUITY_RULES`):** `"Abandono (5 dias úteis) & Proteção"` → `"Regra de Vacância (5 dias úteis)"` com `envio (push)` e `"os acessos são revogados e outro par assume a continuidade"`.

### Qualidade & LGPD (`/governanca/`) — `src/pages/governanca.astro` & `src/data/yuko.ts`
- **`hero-lead` e `SECURITY_CARDS`:** `"proteção contra invasões"` / `"proteção ativa"` / `"auditoria contínua"` → `"Validação de Entradas"` (`revisão 2+ pares`), `"verificação de dependências (bibliotecas de terceiros)"`, `"Segredos fora do código-fonte"` e `"https & hash de senhas"`.
- **LGPD (`LGPD_ITEMS`):** `"sistema estruturado pensando na LGPD"`, explicação de Controladora e Operador e ressalva explícita: `"Não substitui assessoria jurídica."`

### Rodapé e Metadados Globais — `src/components/Footer.astro` & `src/layouts/BaseLayout.astro`
- **`Footer.astro`:** `defaultSummary` (monument e compact) passou a registrar `"em implantação gradual"` e `"suporte pelo período combinado"` (removendo `"suporte contínuo"`); `"Respaldo Coletivo"` → `"Chancela Coletiva"`; âncora `"Proteção & Continuidade"` → `"Continuidade na Prática"`.
- **`BaseLayout.astro`:** `ogImageAlt` padrão ajustado para `"Símbolo e marca Yuko — Comunidade Técnica e Entrega Assistida"`.

---

## 4. Arquivos alterados por subagente e evidência da guarda de escopo (rodada inicial)

### 4.1 Propriedade e execução
- **Fase 0 (Orquestrador):** inventário inicial ([`00-inventario-textual.md`](./00-inventario-textual.md)), guia de termos ([`guia-de-termos.md`](./guia-de-termos.md)), [`PENDENCIAS.md`](../../PENDENCIAS.md), [`FORA-DE-ESCOPO.md`](./FORA-DE-ESCOPO.md), linha de base (`main`).
- **Fase 1 (paralelo):**
  - `SA-1` ([`sa1-home.md`](./sa1-home.md)): `src/pages/index.astro` (corpo) + propostas para `yuko.ts`, `YukoContinuityStage.tsx`, `HeroSculpture.tsx`.
  - `SA-2` ([`sa2-publicos-seletor.md`](./sa2-publicos-seletor.md)): `src/components/YukoOrderSimulator.tsx` + propostas para `AUDIENCE_CARDS` e `SIMULATOR_*`.
  - `SA-3` ([`sa3-subpaginas.md`](./sa3-subpaginas.md)): `src/pages/extensoes.astro`, `src/pages/ciclo.astro`, `src/pages/governanca.astro` (corpo) + propostas para `yuko.ts`.
  - `SA-4` ([`sa4-global.md`](./sa4-global.md)): `src/components/Footer.astro`, `src/layouts/BaseLayout.astro` (`ogImageAlt`) + propostas de `description` e rótulos globais.
- **Fase 2 & 4 (Integração e correções — Orquestrador):** consolidação em `src/data/yuko.ts`, metadados das páginas, `HeroSculpture.tsx`, `YukoContinuityStage.tsx` e ajustes pós-`REV-1`.

### 4.2 Evidência da guarda de escopo (pós-Fase 4)
- **`git diff --stat -- src/`:** exatamente 10 arquivos alterados (`145 insertions(+), 145 deletions(-)`), 100% substituições 1-para-1 de strings. Zero alterações em `src/styles/*`, `src/scripts/*`, `public/*`, configurações, `NAV_ITEMS` ou `src/pages/manual.astro` / constantes do Manual.
- **Esqueleto HTML (3.003 nós nas 5 páginas):** `extensoes`, `ciclo`, `governanca` e `manual` com **0 diferenças estruturais**; `home` com alteração apenas no atributo `aria-label` gerado dinamicamente em `.stage-mobile-tab` pelo título atualizado de `CONTINUITY_STAGES[2..3]`. Contagem de elementos (`section`, `article`, `.m3-card`, `li`, `button`, `a`, `nav a`, `footer a`, `h1`, `h2`, `h3`, `p`) **100% idêntica** ao baseline.
- **Limites de caracteres:** todas as strings visíveis e metadados respeitaram `≤ +15%` (máximo pós-Fase 4: `+14,3%`) para títulos/rótulos/itens/cards e `≤ +25%` (máximo: `+20,8%`) para parágrafos livres.
- **Varredura de termos proibidos no HTML visível compilado (`dist/{index,extensoes,ciclo,governanca}`):** `0` ocorrências restantes (`matches: []`).
- **Capturas de tela nas 3 larguras (`1440`, `768`, `390` px):** `hOverflow false` em todas as 12 combinações página × largura; zero quebras de layout ou truncamentos observados.

---

## 5. Pareceres independentes (`REV-1` e `REV-2`) e correções posteriores (rodada inicial)

- **`REV-1` ([`rev1.md`](./rev1.md)):** **Aprovado com ajustes (0 Bloqueantes, 7 Ajustes, 7 Sugestões)**.
- **`REV-2` ([`rev2.md`](./rev2.md)):** **Aprovado (0 Bloqueantes, 0 Ajustes, 2 Sugestões)**.

---

## 6. Pendências abertas (`P1–P12`) e impacto no texto do site

Detalhamento atualizado em [`PENDENCIAS.md`](../../PENDENCIAS.md).

---

## 7. Recomendações estruturais da rodada inicial

Registradas em [`FORA-DE-ESCOPO.md`](./FORA-DE-ESCOPO.md) junto ao respectivo status após a consolidação na branch `feat/impeccable-conformity`.

---

## 8. Recomendação de revisão jurídica

Recomenda-se que todos os textos que tratam de **LGPD** (enquadramento como Controladora e Operadores, coleta mínima, incidentes e direitos dos titulares), **ausência de vínculo empregatício ou societário e responsabilidade profissional individual** (`§1.2`, `§13.4`) e **modelo de contratação, cobrança e faixas indicativas** (`P1`, `P2`, `P3`, `P4`) passem por **revisão jurídica especializada** antes da adoção comercial definitiva ou da abertura de novos canais de atendimento.

---

## 9. Adendo de Consolidação (`feat/impeccable-conformity`)

Após o acesso direto aos dois documentos canônicos no Google Drive (**`Manual Institucional da Yuko - v1.0.pdf`** e **`Termo de Prestação de Serviços e Política Comercial da Yuko - v1.0.pdf`**), executou-se uma reformulação estrutural completa (UX/UI `/impeccable`, acessibilidade WCAG 2.2 AA, arquitetura informacional, recepção de clientes e infraestrutura) resolvendo integralmente `F1–F13` e atualizando `P1–P12`:

1. **Identidade Visual & Tipografia (`P10`):** adoção da semente padrão **Monocromático Oslo** (`oslo`, `#fafafa` / `#0e1012`), emblema inline `<YukoMark />`, tipografia self-hosted (`Fraunces`, `DM Sans`, `JetBrains Mono`), token `--md-outline-ui` (`>= 3.0:1`), contraste reforçado no medidor do simulador (`>= 3.5:1`), e remoção da tela de bloqueio `SiteIntro` e de `yuko-logo.jpg` / `og-preview.png`.
2. **Hero, Home & Continuidade:** substituição de `"exatidão"` → `"respaldo"`, inclusão de `em implantação gradual` (`§1.3`), remoção de `[data-stage-lens]` e renomeação de `"Por que nenhum projeto fica na mão"` → `"Como protegemos a continuidade de cada projeto"` em palco contido em `<= 100vh`, além da inclusão da seção `#duvidas` (`7` `<details>`) e paridade em `#atuacao`.
3. **Simulador (`Termo v1.0`) & Recepção:** eliminação de `basePriceMin`/`basePriceMax` (`1200–7800`) e da aba `Cliente`; manutenção exclusiva de `Microempresa` e `Desenvolvedor`; medidor adimensional `Piso ↔ Teto` (`Nível 1–4`); enquadramento `Assinatura Mensal (§2.2)` / `Termo Aditivo (§2.3)` com titularidade da microempresa e `Desligamento Assistido sem vendor lock-in`; 3 campos locais opcionais com guarda anti-PII (`§13.2–13.3`), prévia `<pre>`, download `.txt` via `Blob`, cópia e guia dual (`Canais Institucionais e Gerais` no Discord + `Yuko Field` / indicação, sem SLA fixo publicado conforme `§8.1`).
4. **Subpáginas & Glossário:** `/extensoes/` (`Extensões & Rede`) com `P11` estrito (`NYX`/`Expliance` isolados na subseção histórica de `#fundamentos`), `/ciclo/` com `#triagem` (`Criticidade Operacional`), `#papeis` dividido (`5 dias úteis` / `mais de 5 dias úteis`) e `#modelo-comercial` (`Termo v1.0`), `/governanca/` com `chore`, `.env.example`, auditoria automatizada de dependências pré-encerramento (`§10.5`) e separação `#privacidade` vs `#etica`, e `/manual/` com `<dl class="control-dl">` em `#quadro`, resumo do `Termo v1.0` em `#origem` e `GlossaryExplorer` com categorias e limpeza em `#glossario`.
5. **Conformidade Estática (`CONF-01..08`):** eliminação integral de termos proibidos (`\bzero\b`, `garantid*`, `exatidão`, `blindagem`, `Do zero`, `regra 5d`, `1 + 2+ pares`, `#projetos-ativos`, `#conhecimento-tecnico`, `Mola`, placeholders `[...]` e contatos inventados).
