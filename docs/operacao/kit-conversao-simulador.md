# Kit Operacional de Conversão — Simulador Yuko → Triagem → Issue → Anexo I

> **Issue de referência:** `ALE-107` (sincronizado com `ALE-105`, `ALE-106`, `ALE-108`, `ALE-109` e `PENDENCIAS.md P1–P12`) · **Fontes canônicas:** `Manual Institucional da Yuko — v1.0` e `Termo de Prestação de Serviços e Política Comercial da Yuko — v1.0` · **Implementação espelhada:** [`src/components/YukoOrderSimulator.tsx`](../../src/components/YukoOrderSimulator.tsx), [`src/data/simulator.ts`](../../src/data/simulator.ts), [`src/data/pages.ts`](../../src/data/pages.ts), [`api/triagem.ts`](../../api/triagem.ts), [`src/lib/triage-validation.ts`](../../src/lib/triage-validation.ts) e [`LICENSE`](../../LICENSE).

Este documento padroniza o fluxo completo de conversão de uma demanda ou apresentação gerada no `#simulador` do portal até o registro formal em issue rastreável (`Manual §9.1–9.2`) e, quando aprovada e alinhada em escopo (`Etapa 2`), à formalização bilateral pelo **Anexo I do Termo v1.0** ([`docs/operacao/template-anexo-i-termo-v1.md`](./template-anexo-i-termo-v1.md)).

> [!IMPORTANT]
> **Limites normativos (`Manual §1.2, §1.3, §8.1` e `Termo §12.1`):**
> - A Yuko encontra-se em **implantação gradual** (`Manual §1.3`), sem carteira fixa prévia e sem prazo fixo (SLA) publicado para resposta inicial na triagem (`Manual §8.1`).
> - Nenhum documento deste kit substitui assessoria jurídica especializada nem altera o caráter **estritamente bilateral** entre `CONTRATADO (Prestador Executor)` e `CONTRATANTE (Microempresa)` (`Termo §3.1–3.2`).
> - **Proibição estrita:** nunca publicar valores numéricos em R$, faixas de preço inventadas, promessas de SLA fixo ou contatos externos não homologados (e-mail, telefone ou WhatsApp inventados).

---

## 1. Visão geral do fluxo operacional de recepção e conversão

O simulador (`YukoOrderSimulator`) opera **100% no navegador durante o preenchimento e a geração do resumo** (sem envio automático a servidor e sem coleta de PII). Ao acionar **"Gerar resumo para triagem"**, o usuário visualiza o resumo em `<pre>`, pode copiá-lo para a área de transferência ou baixar o arquivo `<codigo>-resumo-yuko.txt` (em minúsculas, ex.: `yk-pr-e1-resumo-yuko.txt`).

Após gerar o resumo local, o painel exibe também o bloco opcional **`.sim-direct-triage`** (`P9` — `SIMULATOR_DIRECT_TRIAGE_CONFIG`), que permite enviar voluntariamente o resumo para **`POST /api/triagem/`** somente após marcação explícita do **consentimento LGPD** (`lgpdConsent: true`), gerando um protocolo `YK-TRI-YYYYMMDD-XXXXXX` — mantendo o download `.txt` e a cópia local como *fallback* permanente.

```text
[1. Simulador no portal (#simulador)]
   ├── Perspectiva Microempresa  ──▶ SOLICITAÇÃO YUKO · YK-<CAT>-<ESC><NIV>
   └── Perspectiva Desenvolvedor ──▶ FICHA DE ATUAÇÃO NA REDE · YK-<CAT>-<ESC><NIV>
          │
          ├──▶ (Fallback permanente: cópia ou download local .txt — sem envio automático)
          └──▶ (Opcional pós-resumo: bloco .sim-direct-triage + consentimento LGPD)
                    │
                    ▼
               POST /api/triagem/ (api/triagem.ts + triage-validation.ts)
                 ├── Valida payload + anti-PII + gera protocolo YK-TRI-YYYYMMDD-XXXXXX
                 ├── Modo "protocol-only" (sem YUKO_TRIAGE_WEBHOOK_URL)
                 └── Modo "forwarded" (com webhook HTTPS configurado em produção)
          │
          ▼
[2. Recepção inicial (Manual §8.1)]
   ├── Via A — Discord: apresentação em "Canais Institucionais e Gerais"
   │           (o .txt completo segue apenas no canal dedicado após triagem)
   ├── Via B — Sem Discord: entrega presencial/direta via Yuko Field
   │           ou indicação de participante da rede
   └── Via C — Canal complementar /api/triagem/ (P9 · protocolo YK-TRI-...)
               apresentado junto ao resumo quando aplicável
          │
          ▼ (Triagem objetiva P5 sem SLA fixo publicado — guarda anti-PII §13.2–13.3)
[3. Abertura de Issue Formal (Manual §9.1–9.2)]
   ├── .github/ISSUE_TEMPLATE/triagem-microempresa.yml (e/ou issue no Linear)
   └── .github/ISSUE_TEMPLATE/ingresso-desenvolvedor.yml
          │
          ▼ (Etapas 1–2 do Ciclo: Viabilidade + Escopo Sintético e Critérios do Pronto)
[4. Formalização Bilateral (Termo v1.0)]
   └── Preenchimento privado do Anexo I (template-anexo-i-termo-v1.md)
       entre Prestador Executor e Microempresa (nunca em canais públicos)
```

### 1.1 Canais de recepção vigentes (`Manual §6.2`, `§8.1` e `P9`)

| Via de entrada | Público / Cenário | Como o `.txt` / resumo é encaminhado | Regra de exposição e sigilo (`Manual §13.2–13.3`) |
|---|---|---|---|
| **Via A · Discord (`Canais Institucionais e Gerais`)** | Microempresas com acesso ao Discord e desenvolvedores independentes (`https://discord.gg/a3kSmBDxp3`) | O interessado apresenta-se em **`Canais Institucionais e Gerais`** (Recepção). O arquivo `.txt` completo é compartilhado **apenas no canal dedicado** (`Canais Operacionais e de Projetos` / `Canais Temporários de Projetos Ativos`) aberto após a triagem inicial. | Proibido colar dados reais de clientes, CPF/CNPJ completos, senhas, chaves de API produtivas ou segredos comerciais em canais abertos. |
| **Via B · `Yuko Field` ou indicação direta** | Microempresas que não utilizam Discord (`Manual §8.1`) | O resumo copiado ou o arquivo `<codigo>-resumo-yuko.txt` é repassado ao integrante da frente **`Yuko Field`** (prospecção contextual ativa) ou ao participante que indicou a rede, que registra a triagem no sistema de gestão de projetos. | O integrante receptor aplica a guarda anti-PII antes de abrir a issue oficial de registro (`Manual §9.1`). |
| **Via C · Envio direto opcional (`/api/triagem/` · `P9`)** | Microempresas e desenvolvedores que desejam emitir protocolo antes de entrar no Discord ou falar com `Yuko Field` | Somente após gerar o resumo e marcar o checkbox obrigatório de **consentimento LGPD** em `.sim-direct-triage`, o navegador envia `POST /api/triagem/` (`profile`, `summaryText`, `categoryCode`, `lgpdConsent: true`, `contactHint?`). O endpoint valida o payload, aplica o filtro anti-PII (`detectSensitivePii`), gera protocolo `YK-TRI-YYYYMMDD-XXXXXX` sem armazenamento persistente no portal e opera em modo **`protocol-only`** (quando `YUKO_TRIAGE_WEBHOOK_URL` não está configurada) ou **`forwarded`** (encaminhamento via `YUKO_TRIAGE_WEBHOOK_URL` em `https:` na produção). | Bloqueia CPF, RG, cartão/CVV, chaves privadas, tokens, URLs de webhook e atribuições de senha (`400 PII_DETECTED`). Em indisponibilidade ou falha (`502 FORWARD_FAILED`), exibe o protocolo (quando gerado) e orienta o *fallback* permanente via `.txt`/cópia + Discord/`Yuko Field`. |

> **Nota sobre canais complementares (`PENDENCIAS.md · P9` / `ALE-106` / `ALE-109`):** O endpoint próprio `/api/triagem/` (*Privacy by Design*, sem SaaS externo e sem armazenamento persistente em banco no portal) já está implantado como canal complementar opcional ao Discord e à frente `Yuko Field`. Continuam **estritamente proibidos** e-mails pessoais, telefones ou números de WhatsApp improvisados em peças públicas.

---

## 2. Mapeamento técnico oficial da saída `.txt` do `YukoOrderSimulator`

### 2.1 Estrutura do código `orderCode`

A função `buildOrderCode` em `src/components/YukoOrderSimulator.tsx` gera códigos no formato:

```text
YK-<CAT>-<ESC><NIV>
```

| Segmento | Valores possíveis | Significado técnico |
|---|---|---|
| `YK` | Fixo | Prefixo institucional Yuko |
| `<CAT>` | `PR`, `AG`, `RT`, `CX`, `LG`, `RG` | Código da categoria de pedido selecionada |
| `<ESC>` | `E` \| `C` | Alcance selecionado: `E` = `Essencial`, `C` = `Completo` |
| `<NIV>` | `1` \| `2` \| `3` \| `4` | Nível calculado de complexidade indicativa (`complexityLevel`) |

### 2.2 Tabela oficial das 6 categorias de pedido (`src/data/simulator.ts`)

| Código | ID no código | Rótulo no site | Perfil associado (`Microempresa`) | Prazo-base (dias úteis) | Faixa de complexidade base | Trilha comercial-base (`Termo v1.0`) | Extensões Yuko associadas | Regras automáticas no simulador |
|---|---|---|---|---|---|---|---|---|
| **`PR`** | `site-presenca` | Site & Presença | Presença com Respaldo (`Acolhimento Digital`) | `5–10` | `1–2` | `assinatura-base` → **Assinatura Mensal (§2.2)** | `Yuko Field`, `Yuko Make`, `Yuko Dev`, `Yuko Work` | Mantém `Assinatura Mensal (§2.2)` em `Essencial` (qualquer momento) e em `Completo` (`Projeto novo` / `Evoluir`); combina com `Termo Aditivo (§2.3)` apenas quando `Completo` + `Resgatar`. |
| **`AG`** | `agenda-pedidos` | Agenda & Pedidos | Atendimento sem Atrito (`Ritmo de Balcão`) | `10–20` | `2–3` | `assinatura-ou-aditivo` | `Yuko Field`, `Yuko Make`, `Yuko Dev`, `Yuko Work` | Fluxos enxutos (`Essencial`, inclusive em `Resgatar`) em `Assinatura Mensal (§2.2)`; `Completo` ou pagamentos/módulos sob medida ativam `Termo Aditivo (§2.3)`. |
| **`RT`** | `cadastro-rotina` | Rotina Interna | Rotina Leve & Segura (`Gestão Central`) | `15–28` | `3–4` | `aditivo-provavel` → **Assinatura Mensal + Termo Aditivo (§2.3)** | `Yuko Field`, `Yuko Make`, `Yuko Dev`, `Yuko Work`, `Yuko Place` | Sempre sinaliza `Assinatura Mensal + Termo Aditivo (§2.3)`. |
| **`CX`** | `automacao-ferramentas` | Automações | Operação Conectada (`Ponte Enxuta`) | `5–14` | `2–3` | `assinatura-ou-aditivo` | `Yuko Field`, `Yuko Inline`, `Yuko Dev`, `Yuko Work` | Automações simples (`Essencial`, inclusive em `Resgatar`) em `§2.2`; `Completo` ou conectores avançados (APIs/ERPs externos) ativam `§2.3`. |
| **`LG`** | `casa-em-ordem` | Segurança & LGPD | Base Organizada (LGPD) (`Cuidado & Sigilo`) | `5–10` | `1–3` | `assinatura-ou-aditivo` | `Yuko Field`, `Yuko Dev`, `Yuko Work`, `Yuko Place` | Ao selecionar `LG`, o simulador marca automaticamente `Trata dados pessoais = true`; em `Essencial` (inclusive `Resgatar`) mantém `§2.2`, e em `Completo` ativa `§2.3`. |
| **`RG`** | `resgate-sistema` | Resgate | Retomada Assistida (`Continuidade Ativa`) | `7–18` | `2–4` | `assinatura-ou-aditivo` | `Yuko Field`, `Yuko Dev`, `Yuko Work`, `Yuko Inline` | Ao selecionar `RG`, o simulador trava `Momento = Resgatar`; em `Essencial` mantém `§2.2` e em `Completo` ativa `§2.3`. |

### 2.3 Modificadores, faixa `Piso ↔ Teto` e regra de enquadramento comercial

1. **Modificadores de cálculo (`calculateEstimate`):**
   - **Alcance:** `Essencial` (`×1.0` dias) vs. `Completo` (`×1.5` dias, `+0.75` na complexidade).
   - **Momento:** `Projeto novo` (`×1.0`), `Evoluir` (`×1.15` dias, `+0.25` complexidade) e `Resgatar` (`×1.0` quando já é categoria `RG`; `×1.25` dias e `+0.5` complexidade nas demais categorias).
   - **Dados & LGPD:** `Trata dados pessoais` soma `+5` dias máximos (`+3` em `RG`; `+0` em `LG` pois já está no escopo) e `+0.35` na complexidade (exceto `LG`).
2. **Tabela adimensional `Piso ↔ Teto` (`Nível 1–4`, sem valores em R$):**

| `complexityLevel` | `complexityLabel` | `Piso` (`effortFloorLabel`) | `Teto` (`effortCeilingLabel`) | Interpretação para triagem |
|---|---|---|---|---|
| **Nível 1** | `Nível 1 · Base enxuta` | `Enxuto` | `Essencial` | Escopo inicial direto, baixa dependência externa, candidato típico à `Mensalidade-Base (§2.2)`. |
| **Nível 2** | `Nível 2 · Moderado` | `Base simples` | `Equilibrado` | Fluxo funcional intermediário; avaliar na triagem se cabe integralmente em `§2.2` ou requer `Termo Aditivo (§2.3)`. |
| **Nível 3** | `Nível 3 · Estruturado` | `Moderado` | `Amplo` | Maior número de regras de negócio ou persistência; exige atenção redobrada à `Maturidade do Problema (§8.1)`. |
| **Nível 4** | `Nível 4 · Sob medida` | `Estruturado` | `Sob medida` | Alta complexidade ou múltiplas integrações; verificar proporcionalidade (`§8.1`) e provável combinação com `Termo Aditivo (§2.3)`. |

3. **Regra oficial `Assinatura Mensal (§2.2)` vs `Assinatura Mensal + Termo Aditivo (§2.3)` (`calculateEstimate`):**
   - **Exibe `Assinatura Mensal (§2.2)`** quando a demanda se enquadra em solução-base: `PR` com alcance `Essencial` (em qualquer momento) ou `PR` `Completo` em `Projeto novo`/`Evoluir`; ou `AG`/`CX`/`LG`/`RG` com alcance `Essencial` (inclusive **`AG/CX/LG Essencial + Resgatar`** e **`RG Essencial`**). Cobre implantação da solução-base, manutenção preventiva e corretiva, atualizações leves dentro do combinado, auxílio em domínio/HTTPS/hospedagem e retaguarda comunitária.
   - **Exibe `Assinatura Mensal + Termo Aditivo (§2.3)`** quando `commercialTrack === 'aditivo-provavel'` (`RT`), quando `scopeSize === 'completo'` em qualquer categoria diferente de `PR`, ou quando `situation === 'resgate'` combinado com `scopeSize === 'completo'` (inclusive em `PR`). Indica que módulos complexos, painéis administrativos sob medida, e-commerce customizado, integrações avançadas com APIs/ERPs/gateways de pagamento, identidade visual completa ou refatorações estruturais seguem orçamento avulso, cronograma específico e aceite próprio via **Termo Aditivo**.

---

## 3. De-Para: Campos do `.txt` → Ficha de Triagem (`Manual §8.1`) → Issue Formal (`Manual §9.2`)

### 3.1 Perspectiva `Microempresa` (`SOLICITAÇÃO YUKO · YK-...`)

| Linha do `.txt` gerado (`YukoOrderSimulator.tsx`) | Origem no simulador | Campo equivalente na Issue (`.github/ISSUE_TEMPLATE/triagem-microempresa.yml`) | Destino na Ficha de Triagem (`§8.1`) / Registro (`§9.2`) |
|---|---|---|---|
| `SOLICITAÇÃO YUKO · YK-...` (+ protocolo `YK-TRI-...` quando enviado via `/api/triagem/`) | `orderCode` (+ `protocolId` de `.sim-direct-triage`) | `Código do simulador (orderCode)` + `Protocolo /api/triagem (opcional)` + prefixo do título | Identificador preliminar (e eventual protocolo `YK-TRI-...`) até receber o `#ID-PROJETO` definitivo (`§9.2`) |
| `Origem: Microempresa (...)` | `involvesClientData` | `Tratamento de dados pessoais (LGPD §13.3)` | Enquadramento LGPD (`Controladora` × `Operador técnico`) |
| `Contato / Empresa: ...` | `contactName` (opcional) | `Identificação não sensível / Empresa` | Referência de contato sem expor CPF/documentos pessoais |
| `Cidade / Ramo: ...` | `contextMeta` (opcional) | `Cidade / Ramo de atuação` | Contexto operacional e aderência regional/setorial (`Yuko Field`) |
| `Contexto informado: ...` | `briefNote` (opcional, máx. 280 chars) | `Contexto operacional informado` | Base para `Maturidade do Problema` e `Impacto Prático no Negócio` (`§8.1`) |
| `Perfil associado` / `Na ponta` / `Resumo` | `profile`, `solution` | Contextualização do resumo | Auxilia tradução de linguagem de negócio para escopo técnico (`Etapa 2`) |
| `Categoria: ... · Alcance ... · Momento ...` | `solution.shortTitle`, `scopeSize`, `situation` | `Categoria de pedido`, `Alcance`, `Momento do projeto` | `Aderência Temática e Proporcionalidade` + `Risco Técnico` (`§8.1`) |
| `Complexidade indicativa: Nível X · ... (Piso → Teto)` | `estimate` | `Complexidade indicativa (Piso ↔ Teto)` | `Capacidade Operacional Disponível` (`§8.1`) e dimensionamento de célula |
| `Enquadramento comercial (Termo v1.0): ...` | `estimate.commercialBadge` | `Enquadramento comercial previsto (Termo v1.0)` | Alinhamento prévio para `Assinatura Mensal (§2.2)` e eventual `Termo Aditivo (§2.3)` |
| `Ritmo estimado: X–Y semanas (A–B dias úteis)` | `estimate.deadlineFull` | Referência no resumo `.txt` | Estimativa orientativa (não constitui SLA nem prazo contratual fechado antes da `Etapa 2`) |
| `Extensões Yuko: ...` | `solution.extensions` | Referência no resumo `.txt` | Indicação das portas da marca mobilizadas (`Field`, `Make`, `Dev`, `Work`, `Place`, `Inline`) |
| `Modelo comercial & titularidade (Termo v1.0): ...` | `commercialOwnershipLine` (`YukoOrderSimulator.tsx:315–316`) | Referência no resumo `.txt` + confirmações de conformidade | Registra contrato bilateral, titularidade de domínios/servidores/dados e código sob medida **mediante quitação (`§9.1`)**, bibliotecas comunitárias sob **licença MIT (`§9.2`)**, correção de defeitos durante assinatura ativa (`§6.1`), `Desligamento Assistido` **mediante aviso prévio formal, sem vendor lock-in (`§8.1, §8.3`)** e nota orientativa (`§12.1`) |
| `Triagem (§8.1): ...` | `triageLine` (`YukoOrderSimulator.tsx:318–319`) | Checkbox de ciência de triagem e recusa objetiva (`P5`) | Explicita os 4 critérios de admissibilidade/recusa (`§8.1`) e ausência de prazo fixo publicado para resposta inicial (`§1.3`) |
| `Entrada no Discord` e `Sem Discord (§8.1): ...` | `intakeDiscordLine` e `intakeFieldLine` (`YukoOrderSimulator.tsx:321–323`) | `Canal de entrada (Manual §8.1)` | Orienta entrada via Discord (`Canais Institucionais e Gerais`), `Yuko Field`, indicação ou envio opcional pós-resumo em `/api/triagem` (`P9`) |
| Blocos fixos técnicos e institucionais (`Ciclo`, `Arquitetura & DoD`, `LGPD`, `Continuidade`, `Enquadramento`) | Regras canônicas (`YukoOrderSimulator.tsx:298–314, 325–326`) | Checkboxes de ciência e guarda anti-PII | Registro de transparência prévia e aceite das regras do `Manual v1.0` e `Termo v1.0` |

### 3.2 Perspectiva `Desenvolvedor` (`FICHA DE ATUAÇÃO NA REDE · YK-...`)

| Linha do `.txt` gerado (`YukoOrderSimulator.tsx`) | Origem no simulador | Campo equivalente na Issue (`.github/ISSUE_TEMPLATE/ingresso-desenvolvedor.yml`) | Uso na governança da rede (`Manual §7` e `§9.2`) |
|---|---|---|---|
| `FICHA DE ATUAÇÃO NA REDE · YK-...` | `orderCode` | `Código do simulador (opcional)` | Referência de interesse técnico/stack simulado |
| `Composição da célula: 1 dev + 2+ pares (...)` | Fixo (`P12`) | Checkboxes de composição e continuidade | Reforça alocação mínima: `1 Executor` + `2+ Revisores` + `Responsável de Suporte` |
| `Participante: ...` | `contactName` (opcional) | `Participante / Usuário no Discord` | Identificação comunitária para coordenação nos canais (`§6.2`) |
| `Stack principal: ...` | `contextMeta` (opcional) | `Stack principal` | Mapeamento de domínio técnico para habilitar execução ou revisão (`§7.2`, `§10.4` e critérios `P7`) |
| `Disponibilidade / Interesse: ...` | `briefNote` (opcional) | `Disponibilidade e contexto técnico` | Apoia avaliação de `Capacidade Operacional Disponível` (`§8.1`) |
| `Papel escolhido: Executar \| Revisar 2+ \| Apoiar` | `devRole` (`executor` \| `revisor` \| `suporte`) | `Papel pretendido na célula` | Alocação funcional nos papéis do `Manual §7.1–7.3` |
| `Categoria`, `Complexidade`, `Enquadramento`, `Ritmo`, `Extensões`, `Entrada no Discord` e `Sem Discord (/api/triagem)` | `solution`, `estimate`, `intakeFieldLine` | `Categorias e frentes de interesse` + `Canal de apresentação` + resumo `.txt` | Contexto das soluções em que o participante deseja colaborar e opção de registro prévio via `/api/triagem` (`P9`) |

### 3.3 Checklist de triagem (`Manual §8.1`), critérios objetivos (`P5`, `P7`), licença `MIT` (`P8`) e conversão em Issue formal (`Manual §9.2`)

Ao receber a solicitação (via Discord, `Yuko Field`, indicação ou protocolo `/api/triagem/`), as frentes de **Organização e Execução** e **Inteligência e Avaliação** aplicam sequencialmente:

1. **Guarda anti-PII imediata (`Manual §13.2–13.3`):** verificar se o relato não contém CPF, RG, senhas, chaves de API ou dados reais de clientes. Se houver, mascarar/remover antes de registrar em qualquer issue (mesmo quando já tiver passado pela triagem automatizada de `/api/triagem/`).
2. **Filtros de Viabilidade (`Manual §8.1`):**
   - *Aderência Temática e Proporcionalidade:* problema concreto solucionável com engenharia de software direta e descomplicada; recusar propostas de complexidade desproporcional.
   - *Capacidade Operacional Disponível:* verificar se há `1 Desenvolvedor Executor` e **`2+` Desenvolvedores Revisores** habilitados na stack (`Manual §7.2`, `§10.4`).
   - *Impacto Prático no Negócio:* ganho tangível de eficiência operacional, automação real ou posicionamento digital.
3. **Os 4 Critérios Objetivos de Recusa na Triagem (`P5`, `Manual §8.1 & §1.3` — `TRIAGE_REFUSAL_CRITERIA` em `/ciclo/#triagem`):**
   - **1. Aderência ao escopo e ao Manual:** pedidos fora do escopo enxuto da comunidade ou incompatíveis com os critérios objetivos do `Manual v1.0 (§8.1)`.
   - **2. Disponibilidade voluntária da rede:** sem `1 Executor` e `2+ Revisores` voluntários disponíveis na stack necessária, o pedido não é assumido e recebe orientação transparente.
   - **3. Criticidade incompatível:** demandas com exigência emergencial contínua ou SLA rígido incompatível com a implantação gradual voluntária (`§1.3`) não são admitidas.
   - **4. Risco técnico ou LGPD:** dependências proprietárias instáveis, *vendor lock-in* ou exposição de dados incompatível com *Privacy by Design* e LGPD (`§13.3`) inviabilizam a entrada.
4. **Critérios de Priorização (quando a demanda superar a capacidade):**
   - *Nível de Criticidade Operacional* → *Maturidade do Problema* → *Risco Técnico e Dependências Externas*.
5. **Os 4 Critérios Objetivos de Habilitação de Revisores `2+` (`P7`, `Manual §7.2, §8.4 & §10.2–10.5` — `REVIEWER_QUALIFICATION_CRITERIA` em `/ciclo/#papeis`):**
   - **1. Domínio comprovado da stack:** experiência prática verificável nas tecnologias maduras adotadas pelo projeto antes de habilitar pareceres técnicos.
   - **2. Adesão ao Manual v1.0 e DoD (`§10.2–10.5`):** compromisso objetivo com repositório central, linter na raiz, commits semânticos, prevenção a SQLi/XSS, `.env.example`, auditoria automatizada de dependências e Regra de Ouro LGPD.
   - **3. Independência em relação ao Executor:** os `2+` revisores devem ser independentes de quem escreveu o código da entrega, vedada a autoaprovação.
   - **4. Validação técnica por pares:** habilitação construída por contribuições revisadas e avaliação técnica conduzida por pares da rede, sem vínculo empregatício.
6. **Regime de Propriedade Intelectual e Licença `MIT` (`P8`, `Termo §9.1–9.2`):**
   - O código-fonte original desenvolvido sob medida pertence exclusivamente à microempresa contratante **mediante quitação regular (`Termo §9.1`)**.
   - Os componentes, modelos e bibliotecas abertas da comunidade Yuko adotam formalmente a **licença MIT** ([`LICENSE`](../../LICENSE) na raiz e `package.json`), assegurando à microempresa uso gratuito, permanente e irrevogável nos projetos da rede (`Termo §9.2`), sem *vendor lock-in*.
7. **Decisão de Triagem:**
   - **Não aprovada ou fora de capacidade:** responder formalmente à microempresa com orientação técnica transparente e respeitosa (`Manual §8.1`), encerrando a issue de triagem com justificativa objetiva vinculada aos 4 critérios (`P5`).
   - **Aprovada / Priorizada:** atribuir o **`#ID-PROJETO` único** (ex.: issue no Linear `ALE-XX` ou tracker oficial) e garantir todos os **6 elementos mínimos do `Manual §9.2`**:
     1. Identificador único da demanda ou projeto (`#ID-PROJETO`);
     2. Caracterização do escopo acordado e **critérios objetivos de aceitação** validados (`Etapa 2`);
     3. Identificação nominal do **Desenvolvedor Executor** e dos **`2+` Desenvolvedores Revisores** (habilitados conforme `P7`);
     4. Apontamento nominal do **Responsável de Suporte** designado para a fase pós-entrega (condição indispensável antes da conclusão na `Etapa 6`, `Manual §8.6`);
     5. Registro dos **pareceres de aprovação técnica** do *Peer Review* (`Etapa 4`);
     6. Registro de **datas, links para repositórios centrais** e documentação de transição entregue à microempresa (`Etapa 6`).
8. **Passagem para o Anexo I (`Termo v1.0`):** após a validação conjunta do escopo escrito na `Etapa 2`, o Prestador Executor (`CONTRATADO`) e a Microempresa (`CONTRATANTE`) preenchem em ambiente privado o [`template-anexo-i-termo-v1.md`](./template-anexo-i-termo-v1.md) com os valores e condicionantes bilateralmente pactuados.

---

## 4. Critérios de portfólio e autorização prévia sem exposição de dados confidenciais (`Termo §9.3`)

O **Termo v1.0, Cláusula 9.3 (`Uso Institucional de Portfólio`)** estabelece:

> *"O CONTRATADO e a comunidade técnica Yuko têm assegurado o direito de mencionar a participação técnica na construção da solução, incluir capturas visuais da interface pública e citar o nome da CONTRATANTE em portfólios profissionais e peças de divulgação institucional, vedada qualquer exposição de dados confidenciais de negócio ou dados pessoais de clientes da microempresa."*

Para operacionalizar esse direito em absoluta conformidade com o sigilo técnico (`Manual §13.2`) e a LGPD (`Manual §13.3` e `Termo §11`), toda menção em portfólio do site, apresentações ou canais públicos deve cumprir o checklist abaixo:

### 4.1 Checklist obrigatório antes de qualquer publicação de portfólio

- [ ] **Instrumento bilateral ativo e entregas homologadas:** confirmar que existe contratação formalizada (`Termo v1.0` + `Anexo I`) com previsão da cláusula `§9.3` (ou autorização escrita específica se for caso piloto não contratado sob o Termo).
- [ ] **Comunicação e alinhamento prévio com a CONTRATANTE:** antes de publicar nome, marca, captura de tela ou relato de caso no site ou em peças institucionais, validar com a microempresa quais elementos públicos estão alinhados (respeitando eventual pedido de anonimização ou reserva comercial).
- [ ] **Restrição estrita à interface pública:** capturas de tela devem mostrar **apenas páginas/interfaces públicas** (ou telas internas **100% povoadas por dados sintéticos fictícios**), jamais telas administrativas reais, relatórios financeiros, estoque real, logs ou painéis operacionais em produção.
- [ ] **Nenhuma exposição de dados pessoais (LGPD / Regra de Ouro):** nenhuma captura, descrição ou exemplo pode exibir nomes, e-mails, telefones, CPFs, pedidos reais ou cadastros de clientes, funcionários ou fornecedores da microempresa.
- [ ] **Nenhuma exposição de dados confidenciais de negócio ou credenciais:** não divulgar faturamento, margens, tabelas internas confidenciais, URLs administrativas privadas, tokens, chaves de API, cabeçalhos de infraestrutura sensíveis ou valores pactuados no `Anexo I`.
- [ ] **Aprovação documental vinculada à issue:** registrar na issue do projeto (`Manual §9.2`) a confirmação da verificação anti-PII e do alinhamento com a microempresa antes de subir qualquer ativo ao repositório público do site.
