# ANEXO I — FOLHA DE ROSTO E TERMO DE ACEITE BILATERAL (MODELO EDITÁVEL)

> **Documento-base:** `Termo de Prestação de Serviços e Política Comercial da Yuko — v1.0` (`Anexo I`, p. 9) · **Issue de referência:** `ALE-107` · **Guia operacional:** [`kit-conversao-simulador.md`](./kit-conversao-simulador.md).

> [!CAUTION]
> **Guarda anti-PII e sigilo (`Manual §13.2–13.3`):**
> Este arquivo é um **modelo em branco** para uso bilateral privado entre `CONTRATADO (Prestador Executor)` e `CONTRATANTE (Microempresa)`.
> **NUNCA** comite cópias preenchidas (contendo CPF, CNPJ, endereços, chaves Pix, dados bancários, e-mails pessoais ou valores comerciais) em repositórios Git públicos, issues abertas ou canais abertos do Discord.

> [!NOTE]
> **Ressalvas institucionais (`Manual §1.2` e `Termo §3.1–3.2, §12.1`):**
> - A contratação formalizada por este instrumento é **estritamente bilateral** entre o Prestador Executor autônomo (`CONTRATADO`) e a Microempresa (`CONTRATANTE`).
> - A comunidade técnica **Yuko** atua exclusivamente na chancela metodológica, revisão técnica por `2+` pares (`peer review`), auditoria de conformidade com o `Manual v1.0` e mediação técnica amigável preliminar — **não** figura como contratante, contratada ou responsável solidária.
> - Este referencial não substitui consultoria ou assessoria jurídica especializada; cabe às partes adequar as cláusulas às suas especificidades antes da assinatura.

---

## Folha de Rosto — Preenchimento Bilateral

*(Substitua os campos entre colchetes `[ ... ]` apenas na cópia privada das partes.)*

### 1. Identificação do Projeto

- **ID do Projeto no Sistema Yuko:** `[ #ID-PROJETO ]`
- **Código de origem no Simulador (se aplicável):** `[ YK-XX-EN / Não aplicável ]`
- **Data de Início da Vigência:** `[ DD/MM/AAAA ]`

### 2. Qualificação do CONTRATADO (Prestador Executor)

- **Nome Completo / Razão Social:** `[ Nome do Prestador Executor ]`
- **CPF / CNPJ:** `[ 000.000.000-00 ou 00.000.000/0000-00 ]`
- **Endereço / Sede:** `[ Logradouro, Número, Complemento, Cidade, UF, CEP ]`
- **E-mail de Contato:** `[ e-mail oficial do prestador ]`
- **Chave Pix / Dados Bancários:** `[ Chave Pix ou Banco / Agência / Conta ]`

### 3. Qualificação da CONTRATANTE (Microempresa)

- **Razão Social:** `[ Razão Social da Microempresa ]`
- **Nome Fantasia:** `[ Nome Fantasia ]`
- **CNPJ:** `[ 00.000.000/0000-00 ]`
- **Representante Legal:** `[ Nome Completo do Representante Legal ]`
- **CPF do Representante:** `[ 000.000.000-00 ]`
- **Endereço da Sede:** `[ Logradouro, Número, Complemento, Cidade, UF, CEP ]`
- **E-mail Institucional:** `[ e-mail institucional da contratante ]`

### 4. Objeto, Escopo Sintético e Responsáveis (`Termo §1.1–1.2` e `Manual §8.2, §8.6, §9.2`)

- **Objeto / Solução-Base Contratada:** `[ Descrição objetiva da solução digital conforme Escopo Sintético e Critérios de Aceitação validados na Etapa 2 ]`
- **Enquadramento Comercial:** `[ ( ) Assinatura Mensal — Mensalidade-Base (Termo §2.2)   ( ) Assinatura Mensal (§2.2) + Termo Aditivo anexo (Termo §2.3) ]`
- **Limite Mensal de Atualizações de Conteúdo Leves (`Termo §2.2`):** `[ número de solicitações ] solicitações ou [ número de horas ] horas técnicas por ciclo mensal`
- **Desenvolvedores Revisores (`2+` pares — `Manual §7.2`):** `[ Identificação dos 2+ pares revisores na issue #ID-PROJETO ]`
- **Responsável de Suporte Designado (`Manual §7.3, §8.6`):** `[ Nome do Responsável de Suporte ]` — período acordado: `[ período combinado ]`

### 5. Condicionantes Comerciais Pactuadas (`Termo §4.1–4.5, §7.1, §12.4`)

- **Valor da Mensalidade-Base (`Termo §2.2, §4.1`):** `R$ [ valor da mensalidade ]`
- **Dia do Vencimento:** `Todo dia [ dia ] de cada mês`
- **Regime de Cobrança (`Termo §4.2`):** `[ ( ) Pré-pago   ( ) Pós-pago ]`
- **Início da Cobrança (`Termo §4.2`):** `[ ( ) Data de assinatura do contrato   ( ) Data de entrega da versão preliminar da solução ]`
- **Forma de Pagamento (`Termo §4.3`):** `[ ( ) Pix   ( ) Boleto Bancário   ( ) Transferência Eletrônica ]`
- **Índice de Reajuste a cada 12 meses (`Termo §4.5`):** `[ índice oficial acordado, ex.: IPCA/IBGE ou IGP-M/FGV ]`
- **Prazo de Tolerância de Inadimplência (`Termo §7.1`):** `[ número de dias ] dias corridos após o vencimento`
- **Comarca Eleita para Foro (`Termo §12.4`):** `[ Cidade / UF ]`

---

## Quadro Complementar de Parâmetros Bilaterais do Termo v1.0

Para evitar lacunas operacionais na celebração do contrato, as partes devem preencher abaixo os parâmetros deixados em aberto para pactuação bilateral no corpo do `Termo v1.0`:

| Cláusula (`Termo v1.0`) | Parâmetro a pactuar entre as partes | Campo editável (sem valores pré-fixados) |
|---|---|---|
| **§4.4** | Condições de eventual Termo Aditivo (entrada / saldo na homologação) | `[ Não aplicável / entrada de X% e saldo de Y% na homologação ]` |
| **§6.2** | Canais de acionamento de suporte do CONTRATADO | Issue/Chamados: `[ link do registro ]` · E-mail: `[ e-mail do prestador ]` · Canal síncrono: `[ canal oficial combinado ]` |
| **§6.3** | Janela regular de atendimento e prazos-alvo (SLA) | Horário: `[ seg a sex, das HH:MM às HH:MM ]` · Falha crítica: `[ resposta X h / alvo Y h úteis ]` · Falha não crítica: `[ resposta X h úteis / alvo Y dias úteis ]` · Conteúdo leve: `[ até X dias úteis ]` |
| **§7.2–7.4** | Encargos após tolerância, notificação e guarda pós-suspensão | Multa moratória: `[ X ]%` · Juros: `[ Y ]% ao mês` · Notificação após `[ N ]` dias com prazo de `[ N ]` dias · Guarda de dados por `[ N ]` dias |
| **§8.1** | Aviso prévio para rescisão sem multa punitiva | `[ número de dias ] dias` (com `Desligamento Assistido` integral conforme `§8.3`) |
| **§9.3** | Alinhamento sobre divulgação em portfólio (sem dados confidenciais/PII) | `[ ( ) Autorizado para interface pública e nome comercial conforme §9.3   ( ) Anonimizado / mediante validação prévia específica ]` |
| **§11.3** | Prazo de comunicação formal de incidentes LGPD | `[ até X horas contadas da ciência do fato ]` |

---

## Termo de Aceite Bilateral

Pelo presente aceite, as partes formalizam a contratação bilateral sob os termos e condições integrais do **Termo de Prestação de Serviços e Política Comercial da Yuko — v1.0**, declarando ciência de que:

1. A titularidade de domínios, servidores, dados, marcas e do código-fonte original desenvolvido sob medida pertence à **CONTRATANTE** (condicionada a titularidade do código ao pagamento regular pactuado, com licença não exclusiva, gratuita, permanente e irrevogável para bibliotecas comunitárias associadas — `Termo §9.1–9.2`).
2. Na hipótese de encerramento contratual, aplica-se o **Desligamento Assistido** (`Termo §8.3`), com entrega ordenada do código-fonte atualizado, esquemas de banco, cópia dos dados brutos, credenciais, DNS e roteiro simplificado de transição.
3. No tratamento de dados pessoais (`Termo §11` e `Manual §13.3`), a **CONTRATANTE** atua como **Controladora** e o **CONTRATADO** como **Operador técnico**, sendo proibida a utilização de dados reais de pessoas físicas em desenvolvimento local ou staging (apenas dados sintéticos ou anonimizados).

Local e data: `[ Cidade / UF ]`, `[ DD/MM/AAAA ]`.

---

`____________________________________________________`
**CONTRATADO:** `[ Nome Completo / Razão Social do Prestador Executor ]`
CPF/CNPJ: `[ 000.000.000-00 ou 00.000.000/0000-00 ]`

`____________________________________________________`
**CONTRATANTE:** `[ Razão Social da Microempresa ]`
CNPJ: `[ 00.000.000/0000-00 ]`
Por seu Representante Legal: `[ Nome Completo do Representante Legal ]`
