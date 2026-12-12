import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { DISCORD_INVITE_URL } from './helpers/constants';
import { assertNoHorizontalOverflow, assertZeroAxeViolations } from './helpers/a11y';
import { assertZeroRuntimeErrors, attachTelemetry, gotoReady } from './helpers/telemetry';

async function scrollAndHydrateGlossary(page: Page): Promise<{
  section: Locator;
  searchInput: Locator;
  liveStatus: Locator;
}> {
  const section = page.locator('#glossario');
  await section.scrollIntoViewIfNeeded();
  const searchInput = section.getByRole('searchbox');
  await expect(searchInput).toBeVisible();
  const liveStatus = section.locator('[aria-live="polite"]').first();
  await expect(liveStatus).toBeVisible();

  const initialStatus = (await liveStatus.textContent()) ?? '';
  await expect(async () => {
    await searchInput.fill('');
    await searchInput.fill('LGPD');
    await expect(liveStatus).not.toHaveText(initialStatus, { timeout: 350 });
  }).toPass({ timeout: 10_000 });

  await searchInput.fill('');
  await expect(liveStatus).toHaveText(initialStatus);

  return { section, searchInput, liveStatus };
}

test.describe('Tier 1–3 Subpages Conformity (/extensoes/, /ciclo/, /governanca/, /manual/) & GlossaryExplorer', () => {
  test('T1-SHL-04 (Subpages): inline <YukoMark /> and compact Footer retain §1.3, §1.2, and #inicio-pagina across all 4 subpages', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    const subpages = ['/extensoes/', '/ciclo/', '/governanca/', '/manual/'] as const;

    for (const route of subpages) {
      await gotoReady(page, route);
      const footerCheck = await page.evaluate(() => {
        const legacyImgCount = document.querySelectorAll('img[src*="yuko-logo"]').length;
        const headerSvg = document.querySelector('header svg');
        const footerSvg = document.querySelector('footer svg');
        const footer = document.querySelector('footer');
        const backTop = footer?.querySelector('a[href="#inicio-pagina"]');
        return {
          legacyImgCount,
          hasHeaderSvg: Boolean(headerSvg && headerSvg.getBoundingClientRect().width > 0),
          hasFooterSvg: Boolean(footerSvg && footerSvg.getBoundingClientRect().width > 0),
          footerText: footer?.innerText ?? '',
          hasBackTop: Boolean(backTop),
        };
      });

      expect(footerCheck.legacyImgCount).toBe(0);
      expect(footerCheck.hasHeaderSvg).toBe(true);
      expect(footerCheck.hasFooterSvg).toBe(true);
      expect(footerCheck.hasBackTop).toBe(true);
      expect(footerCheck.footerText).toMatch(/implanta[çc][ãa]o gradual/i);
      expect(footerCheck.footerText).toMatch(/sem v[íi]nculo/i);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-SUB-EXT-01: /extensoes/ enforces P11 NYX/Expliance scoping, 3 #fundamentos subsections, 6 extensions, 6 fronts, and Discord categories', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/extensoes/');

    const h1Text = (await page.locator('h1').innerText()).trim();
    const extHeroLeadEl = page.locator('.hero-lead');
    const heroLead = (
      await (
        (await extHeroLeadEl.count()) > 0
          ? extHeroLeadEl.first()
          : page.locator('main#conteudo > section:first-of-type p').first()
      ).innerText()
    ).trim();
    expect(h1Text).not.toMatch(/\b(NYX|Expliance)\b/i);
    expect(heroLead).not.toMatch(/\b(NYX|Expliance)\b/i);

    const fundamentos = page.locator('#fundamentos');
    await expect(fundamentos).toBeVisible();
    const fundamentosText = await fundamentos.innerText();
    expect(fundamentosText).toMatch(/Yukon/i);
    expect(fundamentosText).toMatch(/Oslo/i);
    expect(fundamentosText).toMatch(/Verona/i);
    expect(fundamentosText).toMatch(/Tipografia|S[íi]mbolo/i);
    expect(fundamentosText).toMatch(/Interface Adaptativa|Monocrom[áa]tica/i);
    expect(fundamentosText).toMatch(/NYX/i);
    expect(fundamentosText).toMatch(/Expliance/i);

    const subHeadings = await fundamentos.locator('h2, h3, h4').count();
    expect(subHeadings, '#fundamentos must split clearly into titled subsections').toBeGreaterThanOrEqual(
      3,
    );

    const extensoes = page.locator('#extensoes');
    await expect(extensoes).toBeVisible();
    const extensoesText = await extensoes.innerText();
    expect(extensoesText).toMatch(/implanta[çc][ãa]o gradual/i);
    expect(extensoesText).toMatch(/portas p[úu]blicas/i);
    expect(extensoesText).toMatch(/frentes internas/i);
    expect(extensoesText).toMatch(/Exemplo ilustrativo de demanda/i);
    for (const extName of ['Yuko Field', 'Yuko Dev', 'Yuko Make', 'Yuko Place', 'Yuko Work', 'Yuko Inline']) {
      expect(extensoesText).toContain(extName);
    }

    const frentes = page.locator('#frentes');
    await expect(frentes).toBeVisible();
    expect(await frentes.locator('article, li').count()).toBeGreaterThanOrEqual(6);

    const discord = page.locator('#discord');
    await expect(discord).toBeVisible();
    const discordText = await discord.innerText();
    expect(discordText).toMatch(/Convite volunt[áa]rio/i);
    expect(discordText).toMatch(/Institucionais e Gerais/i);
    expect(discordText).toMatch(/Conhecimento T[ée]cnico/i);
    expect(discordText).toMatch(/Tempor[áa]rios de Projetos Ativos/i);
    expect(discordText).not.toMatch(/zero ambiente t[óo]xico/i);

    const inviteLink = discord.locator(`a[href="${DISCORD_INVITE_URL}"]`).first();
    await expect(inviteLink).toBeVisible();
    const rel = (await inviteLink.getAttribute('rel')) ?? '';
    expect(rel).toContain('noopener');
    expect(rel).toContain('noreferrer');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-SUB-CICLO-01: /ciclo/ removes 1.-6. double numbering, exposes top summary, restores Criticidade Operacional, splits #papeis, links /governanca/#... & /manual/#..., and publishes Termo v1.0', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/ciclo/');

    const subHero = page.locator('main#conteudo > section:first-of-type');
    await expect(subHero).toContainText(/Resumo em 3 pontos/i);
    await expect(subHero).toContainText(/Executor \+ 2\+ Revisores/i);

    const cicloHeroLeadEl = page.locator('.hero-lead');
    const heroLead = await (
      (await cicloHeroLeadEl.count()) > 0
        ? cicloHeroLeadEl.first()
        : page.locator('main#conteudo > section:first-of-type p').first()
    ).innerText();
    expect(heroLead).toMatch(/sem caixa-preta/i);
    expect(heroLead).not.toContain('"sem caixa-preta"');

    const etapas = page.locator('#etapas');
    await expect(etapas).toBeVisible();
    const stageTitles = await etapas.locator('h3').allInnerTexts();
    expect(stageTitles.length).toBe(6);
    for (const title of stageTitles) {
      expect(title.trim(), `Stage heading "${title}" must not repeat 1.-6.`).not.toMatch(/^[1-6]\.\s/);
    }
    const etapasText = await etapas.innerText();
    expect(etapasText).toMatch(/etapa\s*01/i);
    expect(etapasText).toMatch(/etapa\s*06/i);
    expect(etapasText).toMatch(/executor/i);
    await expect(etapas.locator('a[href="/governanca/#arquitetura"]').first()).toBeVisible();
    await expect(etapas.locator('a[href="/governanca/#seguranca"]').first()).toBeVisible();

    const triagem = page.locator('#triagem');
    await expect(triagem).toBeVisible();
    const triagemText = await triagem.innerText();
    expect(triagemText).toMatch(/Criticidade Operacional/i);
    expect(triagemText).toMatch(/Crit[ée]rios Objetivos de Recusa na Triagem/i);
    expect(triagemText).toMatch(/Ader[êe]ncia ao escopo e ao Manual/i);
    expect(triagemText).toMatch(/Disponibilidade volunt[áa]ria da rede/i);
    expect(triagemText).toMatch(/Criticidade incompat[íi]vel/i);
    expect(triagemText).toMatch(/Risco t[ée]cnico ou LGPD/i);
    expect(triagemText).toMatch(/n[ãa]o h[áa] SLA nem prazo fixo publicado/i);
    await expect(triagem.locator('a[href="/governanca/#privacidade"]').first()).toBeVisible();

    const registro = page.locator('#registro');
    await expect(registro).toBeVisible();
    const registroText = await registro.innerText();
    expect(registroText).toMatch(/issue/i);
    expect(registroText).toMatch(/combinado verbal|acordo verbal|informal/i);

    const papeis = page.locator('#papeis');
    await expect(papeis).toBeVisible();
    const papeisText = await papeis.innerText();
    expect(papeisText).toMatch(/Pap[ée]is na Entrega/i);
    expect(papeisText).toMatch(/Protocolos de Continuidade/i);
    expect(papeisText).toMatch(/Crit[ée]rios Objetivos de Entrada & Habilita[çc][ãa]o de Revisores 2\+/i);
    expect(papeisText).toMatch(/Dom[íi]nio comprovado da stack/i);
    expect(papeisText).toMatch(/Ades[ãa]o ao Manual v1\.0 e DoD/i);
    expect(papeisText).toMatch(/Independ[êe]ncia em rela[çc][ãa]o ao Executor/i);
    expect(papeisText).toMatch(/Valida[çc][ãa]o t[ée]cnica por pares/i);
    expect(papeisText).toMatch(/Executor/i);
    expect(papeisText).toMatch(/2\+\s*Revisores/i);
    expect(papeisText).toMatch(/Respons[áa]vel de Suporte/i);
    expect(papeisText).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(papeisText).not.toMatch(/regra d[eo]s 5 dias(?!\s+[úu]teis)/i);
    await expect(papeis.locator('a[href="/governanca/#etica"]').first()).toBeVisible();

    const modelo = page.locator('#modelo-comercial');
    await expect(modelo).toBeVisible();
    const modeloText = await modelo.innerText();
    expect(modeloText).toMatch(/Termo v1\.0/i);
    expect(modeloText).toMatch(/Mensalidade-Base/i);
    expect(modeloText).toMatch(/Termo Aditivo/i);
    expect(modeloText).toMatch(/Desligamento Assistido/i);
    expect(modeloText).toMatch(/lock-in/i);
    expect(modeloText).not.toMatch(/\[R\$\]|\[X\]|\[Y\]|\[30\]|\[48\]|\[valor/i);
    await expect(modelo.locator('a[href="/manual/#termo"]').first()).toBeVisible();
    await expect(modelo.locator('a[href="/manual/#glossario"]').first()).toBeVisible();
    await expect(modelo.locator('a[href="/governanca/#privacidade"]').first()).toBeVisible();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T2-SUB-GOV-01: /governanca/ restores chore, .env.example, pre-closure dep audit, capitalized STACK_ITEMS, and separates #privacidade from #etica', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/governanca/');

    const arquitetura = page.locator('#arquitetura');
    await expect(arquitetura).toBeVisible();
    const arqText = await arquitetura.innerText();
    expect(arqText).toMatch(/\bchore\b/i);
    expect(arqText).toMatch(/auditoria.*depend[êe]ncia|depend[êe]ncias.*vulnerabilidades/i);
    expect(arqText).toMatch(/licen[çc]a\s+MIT/i);
    expect(arqText).toContain('LICENSE');
    expect(arqText).toMatch(/mediante quita[çc][ãa]o/i);

    const stackCards = arquitetura.locator('article, [class*="stack"]').filter({
      has: page.locator('h3, h4, strong, dt'),
    });
    const stackCardDescriptions = await stackCards.locator('p').allInnerTexts();
    expect(stackCardDescriptions.length).toBeGreaterThanOrEqual(4);
    for (const desc of stackCardDescriptions) {
      const trimmed = desc.trim();
      const afterPrefix = trimmed.replace(/^[^:]+:\s*/, '');
      const candidate = afterPrefix.length > 0 ? afterPrefix : trimmed;
      if (candidate.length > 0) {
        expect(
          candidate[0],
          `STACK_ITEMS description "${trimmed}" must start uppercase after label prefix`,
        ).toMatch(/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/);
      }
    }

    const seguranca = page.locator('#seguranca');
    await expect(seguranca).toBeVisible();
    const segText = await seguranca.innerText();
    expect(segText).toMatch(/SQLi|XSS/i);
    expect(segText).toMatch(/HTTPS|Argon2|bcrypt/i);
    expect(segText).toContain('.env.example');
    expect(segText).toMatch(/depend[êe]ncias/i);

    const secCards = seguranca.locator('article, [class*="card"]').filter({
      has: page.locator('h3, h4'),
    });
    const secStyles = await secCards.evaluateAll((els) =>
      els.map((el) => {
        const s = window.getComputedStyle(el);
        return `${s.backgroundColor}|${s.borderTopWidth}|${s.boxShadow}`;
      }),
    );
    expect(new Set(secStyles).size, 'Security cards must have uniform elevation').toBe(1);

    const privacidade = page.locator('#privacidade');
    await expect(privacidade).toBeVisible();
    const privText = await privacidade.innerText();
    expect(privText).toMatch(/Controladora/i);
    expect(privText).toMatch(/Operadores/i);
    expect(privText).toMatch(/Privacy by Design/i);
    expect(privText).not.toMatch(/Media[çc][ãa]o de Conflitos/i);
    expect(privText).not.toMatch(/\bzero\b/i);
    await expect(privacidade.locator('#diagnostico-prontidao')).toBeVisible();

    const etica = page.locator('#etica');
    await expect(etica).toBeVisible();
    const eticaText = await etica.innerText();
    expect(eticaText).toMatch(/Media[çc][ãa]o de Conflitos em 3 Passos/i);
    expect(eticaText).toMatch(/Di[áa]logo Direto/i);
    expect(eticaText).toMatch(/Media[çc][ãa]o por Pares/i);
    expect(eticaText).toMatch(/Decis[ãa]o Coletiva/i);
    expect(eticaText).toMatch(/Autonomia sem V[íi]nculo/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-GOV-DIAG-01: GovernanceChecklist (#diagnostico-prontidao) toggles items, updates aria-live readiness, copies report, links /#simulador, triggers 0 external requests, and passes WCAG 2.2 AA', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      locale: 'pt-BR',
      timezoneId: 'America/Sao_Paulo',
      permissions: ['clipboard-read', 'clipboard-write'],
    });

    try {
      const page = await context.newPage();
      const telemetry = await attachTelemetry(page);
      await gotoReady(page, '/governanca/');

      const extBefore = telemetry.snapshotExternalRequestCount();

      const diag = page.locator('#diagnostico-prontidao');
      await diag.scrollIntoViewIfNeeded();
      await expect(diag).toBeVisible();

      const checkboxes = diag.locator('button[role="checkbox"]');
      expect(await checkboxes.count()).toBe(8);

      const scoreLive = diag.locator('.gov-diag-score-group[aria-live="polite"]');
      const summaryLive = diag.locator('.gov-diag-summary[aria-live="polite"]');
      const progressBar = diag.locator('[role="progressbar"]');

      await expect(scoreLive).toContainText('0 de 8 itens (0%)');
      await expect(scoreLive).toContainText(/Aten[çc][ãa]o priorit[áa]ria/i);
      await expect(progressBar).toHaveAttribute('aria-valuenow', '0');
      await expect(progressBar).toHaveAttribute('aria-valuemax', '8');

      // Hydrate client:visible island via resilient click retry
      await expect(async () => {
        await checkboxes.nth(0).click();
        await expect(checkboxes.nth(0)).toHaveAttribute('aria-checked', 'true', { timeout: 350 });
      }).toPass({ timeout: 10_000 });

      await expect(scoreLive).toContainText('1 de 8 itens (13%)');
      await expect(progressBar).toHaveAttribute('aria-valuenow', '1');

      // Toggle 2 more -> 3/8 (Base em construção)
      await checkboxes.nth(1).click();
      await checkboxes.nth(4).click();
      await expect(scoreLive).toContainText('3 de 8 itens (38%)');
      await expect(scoreLive).toContainText(/Base em constru[çc][ãa]o/i);
      await expect(summaryLive).toContainText(/lacunas abertas/i);

      // Copy diagnostic report & verify aria-live feedback + clipboard content
      const copyBtn = diag.getByRole('button', { name: /Copiar diagn[óo]stico/i });
      const copyFeedback = diag.locator('.gov-diag-feedback[aria-live="polite"]');
      await copyBtn.click();
      await expect(copyFeedback).toContainText(/Diagn[óo]stico copiado/i);
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText).toContain('Prontidão atual: 3 de 8 controles (38%)');
      expect(clipboardText).toContain('Eixo 1 — Continuidade & Titularidade: 2/4');
      expect(clipboardText).toContain('Eixo 2 — LGPD & Segurança: 1/4');
      expect(clipboardText).toContain('/#simulador');

      // Toggle remaining 5 items -> 8/8 (Prontidão completa)
      for (const idx of [2, 3, 5, 6, 7]) {
        await checkboxes.nth(idx).click();
      }
      await expect(scoreLive).toContainText('8 de 8 itens (100%)');
      await expect(scoreLive).toContainText(/Prontid[ãa]o completa/i);
      await expect(progressBar).toHaveAttribute('aria-valuenow', '8');
      await expect(diag.locator('.gov-diag-gap-list')).toHaveCount(0);

      // WCAG 2.2 AA audit on interactive GovernanceChecklist
      await assertZeroAxeViolations(page, 'GovernanceChecklist (#diagnostico-prontidao)', {
        include: ['#diagnostico-prontidao'],
      });
      await assertNoHorizontalOverflow(page, 'GovernanceChecklist desktop 1280x720');

      // Clear button resets all 8 items back to 0%
      await diag.getByRole('button', { name: /Limpar marca[çc][õo]es/i }).click();
      await expect(scoreLive).toContainText('0 de 8 itens (0%)');
      await expect(progressBar).toHaveAttribute('aria-valuenow', '0');

      // Verify /#simulador CTA link & zero external requests
      const simLink = diag.locator('a[href="/#simulador"]');
      await expect(simLink).toBeVisible();
      await expect(simLink).toContainText(/simulador/i);

      expect(
        telemetry.snapshotExternalRequestCount(),
        'GovernanceChecklist must trigger 0 external requests',
      ).toBe(extBefore);
      await assertZeroRuntimeErrors(telemetry);
    } finally {
      await context.close();
    }
  });

  test('T2-SUB-MANUAL-01: /manual/ uses semantic <dl> in #quadro (zero tables/mobile overflow) and Termo v1.0 card (#termo) with links in #origem', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoReady(page, '/manual/');

    const subHero = page.locator('main#conteudo > section:first-of-type');
    await expect(subHero.locator('a[href="#termo"]')).toBeVisible();
    await expect(subHero.locator('a[href="#glossario"]')).toBeVisible();

    const quadro = page.locator('#quadro');
    await expect(quadro).toBeVisible();
    await expect(quadro.locator('table')).toHaveCount(0);
    await expect(quadro.locator('dl')).toHaveCount(1);
    expect(await quadro.locator('dl dt').count()).toBe(4);
    expect(await quadro.locator('dl dd').count()).toBe(4);

    await assertNoHorizontalOverflow(page, '/manual/ at 390x844');

    const origem = page.locator('#origem');
    await expect(origem).toBeVisible();
    const origemText = await origem.innerText();
    expect(origemText).toMatch(/Ressalvas Jur[íi]dicas/i);
    expect(origemText).toMatch(/NYX.*Expliance.*Yuko/i);
    expect(origemText).toMatch(/Implanta[çc][ãa]o Gradual/i);
    expect(origemText).toMatch(/Termo v1\.0/i);
    expect(origemText).not.toMatch(/Guia R[áa]pido de Navega[çc][ãa]o|palco de continuidade/i);

    const termoCard = page.locator('#termo');
    await expect(termoCard).toBeVisible();
    await expect(termoCard).toContainText(/licen[çc]a MIT/i);
    await expect(termoCard).toContainText(/mediante quita[çc][ãa]o/i);
    await expect(termoCard.locator('a[href="/ciclo/#modelo-comercial"]')).toBeVisible();
    await expect(termoCard.locator('a[href="#glossario"]')).toBeVisible();

    const glossarioSection = page.locator('#glossario');
    await expect(glossarioSection).toContainText(/licen[çc]a MIT/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-GLOSS-01: GlossaryExplorer visible <label>, live count, category chips, search, single-card layout, empty state, and clear reset', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/manual/');

    const { section, searchInput, liveStatus } = await scrollAndHydrateGlossary(page);

    const inputId = await searchInput.getAttribute('id');
    expect(inputId).toBeTruthy();
    const labelFor = section.locator(`label[for="${inputId}"]`);
    await expect(labelFor).toBeVisible();

    const fullText = await section.innerText();
    expect(fullText).toMatch(/\bchore\b/i);
    expect(fullText).toMatch(/5\s+dias\s+[úu]teis/i);
    expect(fullText).not.toMatch(/garantida|\bzero\b/i);

    const initialCountMatch = /\d+/.exec((await liveStatus.textContent()) ?? '');
    const initialCount = initialCountMatch ? Number.parseInt(initialCountMatch[0], 10) : 0;
    expect(initialCount).toBeGreaterThanOrEqual(8);

    const filterChips = section.locator('button[aria-pressed]');
    const chipCount = await filterChips.count();
    expect(chipCount).toBeGreaterThanOrEqual(3);

    const cardSelector = 'article, li:has(h3, h4), [class*="glossary-card"], [class*="term-card"]';
    const secondChip = filterChips.nth(1);
    await secondChip.click();
    await expect(secondChip).toHaveAttribute('aria-pressed', 'true');
    const filteredText = (await liveStatus.textContent()) ?? '';
    expect(filteredText).not.toBe(`Exibindo ${initialCount}`);

    // Test combined non-default category chip + matching query BEFORE resetting to first ("Todos") chip
    const activeCards = section.locator(cardSelector);
    const secondChipCount = await activeCards.count();
    expect(secondChipCount).toBeGreaterThanOrEqual(1);
    expect(secondChipCount).toBeLessThan(initialCount);

    const firstChipTermHeading = (
      await activeCards.first().locator('h3, h4, dt, strong').first().innerText()
    ).trim();
    const queryToken =
      firstChipTermHeading
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-ZÀ-ÿ0-9-]/g, ''))
        .sort((a, b) => b.length - a.length)[0] ?? '';
    expect(queryToken.length).toBeGreaterThanOrEqual(2);

    await searchInput.fill(queryToken);
    await expect(async () => {
      const comboCount = await activeCards.count();
      expect(comboCount).toBeGreaterThanOrEqual(1);
      expect(comboCount).toBeLessThanOrEqual(secondChipCount);
    }).toPass({ timeout: 5_000 });

    // Combined non-default category chip + non-matching query -> 0-result combo
    await searchInput.fill('xyz-combo-inexistente');
    await expect(section.getByText(/Nenhum termo encontrado/i)).toBeVisible();
    expect(await activeCards.count()).toBe(0);

    // Reset to first ("Todos") chip for full-catalog search, single-card, empty & clear checks
    await filterChips.first().click();
    await expect(filterChips.first()).toHaveAttribute('aria-pressed', 'true');
    await searchInput.fill('LGPD');
    const lgpdCards = section.locator(cardSelector);
    expect(await lgpdCards.count()).toBeGreaterThanOrEqual(1);

    await searchInput.fill('Chancela Coletiva');
    const singleCards = section.locator(cardSelector);
    expect(await singleCards.count()).toBe(1);
    const singleBox = await singleCards.first().boundingBox();
    const containerBox = await section.boundingBox();
    expect(singleBox).not.toBeNull();
    expect(containerBox).not.toBeNull();
    expect(
      (singleBox?.width ?? 0) / (containerBox?.width ?? 1),
      'Single glossary result must span cleanly without cramped 50% orphan grid defect',
    ).toBeGreaterThan(0.55);

    await searchInput.fill('xyz-inexistente');
    await expect(section.getByText(/Nenhum termo encontrado/i)).toBeVisible();
    expect(await singleCards.count()).toBe(0);

    const clearBtn = section.getByRole('button', { name: /limpar/i }).first();
    await expect(clearBtn).toBeVisible();
    await clearBtn.click();
    await expect(searchInput).toHaveValue('');
    const resetStatus = (await liveStatus.textContent()) ?? '';
    expect(resetStatus).toContain(String(initialCount));

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-GLOSS-ADVERSARIAL-01: direct /manual/#glossario hydration, diacritic-insensitive search, regex/XSS/whitespace handling, and clear focus return', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/manual/#glossario');

    const section = page.locator('#glossario');
    const searchInput = section.getByRole('searchbox');
    const liveStatus = section.locator('#glossaryStatus');
    const items = section.locator('[data-glossary-item="true"]');
    const emptyCard = section.locator('#glossaryEmpty');

    // Hydrate via direct deep-link without calling scrollIntoViewIfNeeded()
    const initialStatus = (await liveStatus.textContent()) ?? '';
    await expect(async () => {
      await searchInput.fill('');
      await searchInput.fill('LGPD');
      await expect(liveStatus).not.toHaveText(initialStatus, { timeout: 350 });
    }).toPass({ timeout: 10_000 });
    await searchInput.fill('');
    const totalCount = await items.count();
    expect(totalCount).toBeGreaterThanOrEqual(8);

    // Unaccented PT-BR queries must match accented terms/definitions
    for (const query of ['revisao', 'criterio', 'seguranca', 'inercia', 'extensoes', 'dependencia']) {
      await searchInput.fill(query);
      expect(
        await items.count(),
        `Unaccented query "${query}" must match >= 1 glossary item`,
      ).toBeGreaterThanOrEqual(1);
      await expect(emptyCard).toBeHidden();
    }

    // Regex metacharacters must not throw errors
    for (const meta of ['[', '(', '*', '\\', '.*+?^${}|']) {
      await searchInput.fill(meta);
      await expect(liveStatus).toContainText(meta);
    }

    // XSS payload renders safely as text with 0 injected img DOM nodes
    const xssPayload = '<img src=x onerror=alert(1)>';
    await searchInput.fill(xssPayload);
    await expect(liveStatus).toContainText(xssPayload);
    expect(await section.locator('img').count()).toBe(0);

    // Whitespace-only query keeps full catalog visible while exposing Clear button
    await searchInput.fill('   ');
    expect(await items.count()).toBe(totalCount);
    const clearBtn = section.getByRole('button', { name: /limpar busca e filtros/i });
    await expect(clearBtn).toBeVisible();

    // Switching category during 0-result state preserves #glossaryEmpty visibility
    await searchInput.fill('xyz-zero-match');
    await expect(emptyCard).toBeVisible();
    await section.locator('button[aria-pressed]').nth(1).click();
    await expect(emptyCard).toBeVisible();
    expect(await items.count()).toBe(0);

    // Keyboard Enter on Clear (×) resets input and restores focus to #glossarySearch
    await clearBtn.focus();
    await page.keyboard.press('Enter');
    await expect(searchInput).toHaveValue('');
    await expect(searchInput).toBeFocused();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-SUB-HEADINGS-01: valid heading hierarchy (single h1, zero skipped heading levels) across all 5 canonical routes', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    const routes = ['/', '/extensoes/', '/ciclo/', '/governanca/', '/manual/'] as const;

    for (const route of routes) {
      await gotoReady(page, route);
      const headings = await page.evaluate(() =>
        Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((el) => ({
          level: Number.parseInt(el.tagName.slice(1), 10),
          text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
        })),
      );

      expect(headings.length, `${route} must render headings`).toBeGreaterThan(0);
      expect(
        headings.filter((h) => h.level === 1).length,
        `${route} must have exactly 1 <h1>`,
      ).toBe(1);
      expect(headings[0].level, `${route} first heading must be h1`).toBe(1);

      for (let i = 1; i < headings.length; i += 1) {
        expect(
          headings[i].level,
          `${route} heading "${headings[i].text}" (h${headings[i].level}) skipped level after "${headings[i - 1].text}" (h${headings[i - 1].level})`,
        ).toBeLessThanOrEqual(headings[i - 1].level + 1);
      }
    }

    await assertZeroRuntimeErrors(telemetry);
  });
});
