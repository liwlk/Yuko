import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { DISCORD_INVITE_URL } from './helpers/constants';
import { assertZeroRuntimeErrors, attachTelemetry, gotoReady } from './helpers/telemetry';

async function scrollAndHydrateSimulator(page: Page): Promise<Locator> {
  const sim = page.locator('#simulador');
  await sim.scrollIntoViewIfNeeded();
  const microTab = sim.getByRole('tab', { name: /microempresa/i });
  await expect(microTab).toBeVisible();

  const devTab = sim.getByRole('tab', { name: /desenvolvedor/i });
  await expect(async () => {
    await devTab.click();
    await expect(devTab).toHaveAttribute('aria-selected', 'true', { timeout: 350 });
  }).toPass({ timeout: 10_000 });
  await microTab.click();
  await expect(microTab).toHaveAttribute('aria-selected', 'true');

  return sim;
}

async function resolveLgpdControls(sim: Locator): Promise<{
  isTwoChipGroup: boolean;
  positiveBtn: Locator;
  negativeBtn: Locator;
}> {
  const chipButtons = sim
    .locator('button[aria-pressed]')
    .filter({ hasNotText: /^Seguran[çc]a\s*&\s*LGPD/i });

  const negativeCandidate = chipButtons
    .filter({ hasText: /sem coleta|sem dados|n[ãa]o coleta|sem lgpd/i })
    .first();
  const positiveCandidate = chipButtons
    .filter({ hasText: /coleta sens[íi]vel|dados sens[íi]veis|com coleta|lgpd ativa|trata dados|dados pessoais/i })
    .first();

  if ((await negativeCandidate.count()) > 0 && (await positiveCandidate.count()) > 0) {
    return {
      isTwoChipGroup: true,
      positiveBtn: positiveCandidate,
      negativeBtn: negativeCandidate,
    };
  }

  return {
    isTwoChipGroup: false,
    positiveBtn: positiveCandidate,
    negativeBtn: positiveCandidate,
  };
}

async function setLgpdEnabled(sim: Locator, enabled: boolean): Promise<void> {
  const { isTwoChipGroup, positiveBtn, negativeBtn } = await resolveLgpdControls(sim);
  await expect(positiveBtn).toBeVisible();
  if (isTwoChipGroup) {
    await (enabled ? positiveBtn : negativeBtn).click();
  } else {
    const current = (await positiveBtn.getAttribute('aria-pressed')) === 'true';
    if (current !== enabled) {
      await positiveBtn.click();
    }
  }
  await expect(positiveBtn).toHaveAttribute('aria-pressed', enabled ? 'true' : 'false');
}

async function captureMeterSnapshot(sim: Locator): Promise<{
  text: string;
  meterSignature: string;
  hookMatch: string;
}> {
  return sim.evaluate((root) => {
    const meter =
      root.querySelector('[role="meter"], [role="progressbar"]') ??
      root.querySelector(
        '[aria-label*="complexidade" i], [aria-label*="esforço" i], [aria-label*="piso" i]',
      );
    let meterSignature: string;
    if (meter) {
      const ariaVal =
        meter.getAttribute('aria-valuenow') ?? meter.getAttribute('aria-valuetext') ?? '';
      const htmlRects = Array.from(meter.querySelectorAll('div, span'))
        .slice(0, 4)
        .map((node) => {
          const r = node.getBoundingClientRect();
          return `${Math.round(r.left)}:${Math.round(r.width)}`;
        });
      const svgRects = Array.from(meter.querySelectorAll('svg path, svg rect, svg circle'))
        .slice(0, 4)
        .map((node) => {
          const r = node.getBoundingClientRect();
          return `${Math.round(r.left)}:${Math.round(r.width)}`;
        });
      const childRects = [...htmlRects, ...svgRects].join(',');
      meterSignature = `${ariaVal}|${childRects}`;
    } else {
      const bar = Array.from(root.querySelectorAll('div, span')).find((el) => {
        if (el.closest('button, input, textarea, select')) return false;
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return (
          rect.width >= 80 &&
          rect.height >= 4 &&
          rect.height <= 28 &&
          el.children.length >= 1 &&
          style.backgroundColor !== 'rgba(0, 0, 0, 0)'
        );
      });
      const childRect = bar?.firstElementChild?.getBoundingClientRect();
      meterSignature = childRect
        ? `bar|${Math.round(childRect.left)}|${Math.round(childRect.width)}`
        : '';
    }

    const hookText = root.textContent ?? '';
    return {
      text: (root as HTMLElement).innerText,
      meterSignature,
      hookMatch: /Na ponta[\s\S]{0,220}/.exec(hookText)?.[0] ?? '',
    };
  });
}

test.describe('Tier 1–3 Order Simulator & Client Reception (Termo v1.0)', () => {
  test('T3-SIM-TABS-01: strictly 2 tabs (Microempresa | Desenvolvedor), keyboard navigation, zero Cliente tab, and Na ponta vs Papel na rede parity', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    const tabs = sim.locator('[role="tab"]');
    expect(await tabs.count()).toBe(2);

    const tabLabels = await tabs.allInnerTexts();
    expect(tabLabels[0]).toMatch(/microempresa/i);
    expect(tabLabels[1]).toMatch(/desenvolvedor/i);
    expect(tabLabels.join(' ')).not.toMatch(/cliente/i);

    const simText = await sim.innerText();
    expect(simText).not.toMatch(/Gerar indica[çc][ãa]o|INDICA[ÇC][ÃA]O DE EXPERI[ÊE]NCIA/i);

    const microTab = tabs.nth(0);
    const devTab = tabs.nth(1);

    await expect(sim.getByText(/Na ponta/i).first()).toBeVisible();
    await expect(sim.getByText(/Papel na rede/i)).toHaveCount(0);

    await microTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(devTab).toHaveAttribute('aria-selected', 'true');
    await expect(sim.getByText(/Papel na rede/i).first()).toBeVisible();
    await expect(sim.getByText(/Na ponta/i)).toHaveCount(0);

    await page.keyboard.press('Home');
    await expect(microTab).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('End');
    await expect(devTab).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('ArrowLeft');
    await expect(microTab).toHaveAttribute('aria-selected', 'true');

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-EDGES-01: Segurança & LGPD auto-activates LGPD, and Resgate locks Resgatar while disabling Projeto novo / Evoluir', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    await sim.getByRole('button', { name: /Site & Presen[çc]a/i }).click();
    await setLgpdEnabled(sim, false);

    await sim.getByRole('button', { name: /Seguran[çc]a & LGPD/i }).click();
    const { positiveBtn } = await resolveLgpdControls(sim);
    await expect(positiveBtn).toHaveAttribute('aria-pressed', 'true');

    await sim.getByRole('button', { name: /^Resgate\b/i }).click();
    const resgatarChip = sim.getByRole('button', { name: /^Resgatar$/i });
    const novoChip = sim.getByRole('button', { name: /^Projeto novo$/i });
    const evoluirChip = sim.getByRole('button', { name: /^Evoluir$/i });

    expect(await sim.getByRole('button', { name: /Do zero/i }).count()).toBe(0);
    await expect(resgatarChip).toHaveAttribute('aria-pressed', 'true');
    await expect(novoChip).toBeDisabled();
    await expect(evoluirChip).toBeDisabled();

    await sim.getByRole('button', { name: /Site & Presen[çc]a/i }).click();
    await expect(novoChip).toBeEnabled();
    await expect(evoluirChip).toBeEnabled();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-METER-01: visible group headings, zero BRL pricing, Piso <-> Teto interval meter shifts, Termo v1.0 track, and dynamic Na ponta hook', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    const simText = await sim.innerText();
    expect(simText).not.toMatch(/R\$\s*\d|N[íi]vel de custo/i);
    expect(simText).toMatch(/Alcance/i);
    expect(simText).toMatch(/Momento/i);
    expect(simText).toMatch(/Dados\s*&\s*LGPD|Privacidade/i);

    await sim.getByRole('button', { name: /Site & Presen[çc]a/i }).click();
    await sim.getByRole('button', { name: /Essencial/i }).click();
    await sim.getByRole('button', { name: /^Projeto novo$/i }).click();
    await setLgpdEnabled(sim, false);

    const lowSnap = await captureMeterSnapshot(sim);
    expect(lowSnap.text).toMatch(/Assinatura Mensal/i);
    expect(lowSnap.text).toMatch(/N[íi]vel\s*[1-4]/i);
    expect(lowSnap.text).toMatch(/\bPiso\b/i);
    expect(lowSnap.text).toMatch(/\bTeto\b/i);
    expect(lowSnap.meterSignature.length, 'Low complexity meterSignature must be non-empty').toBeGreaterThan(0);

    await sim.getByRole('button', { name: /Rotina Interna/i }).click();
    await sim.getByRole('button', { name: /Completo/i }).click();
    await sim.getByRole('button', { name: /^Resgatar$/i }).click();
    await setLgpdEnabled(sim, true);

    const highSnap = await captureMeterSnapshot(sim);
    expect(highSnap.text).toMatch(/Termo Aditivo/i);
    expect(highSnap.text).toMatch(/\bPiso\b/i);
    expect(highSnap.text).toMatch(/\bTeto\b/i);
    expect(highSnap.meterSignature.length, 'High complexity meterSignature must be non-empty').toBeGreaterThan(0);
    expect(highSnap.hookMatch).not.toBe(lowSnap.hookMatch);
    expect(
      highSnap.meterSignature,
      'Complexity meter state/position must update between low and high configurations',
    ).not.toBe(lowSnap.meterSignature);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-LGPD-01: conditional LGPD Controladora output changes cleanly in generated <pre>', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    await sim.getByRole('button', { name: /Site & Presen[çc]a/i }).click();
    await setLgpdEnabled(sim, false);

    const generateBtn = sim.getByRole('button', { name: /gerar resumo/i });
    await generateBtn.click();

    const pre = sim.locator('pre').first();
    await expect(pre).toBeVisible();
    const offText = (await pre.textContent()) ?? '';
    const offOrigemLine = offText.split('\n').find((line) => /Origem:/i.test(line)) ?? '';
    expect(offOrigemLine, 'When LGPD is OFF, Origem must not state Controladora').not.toMatch(
      /Controladora/i,
    );
    expect(offOrigemLine).toMatch(/sem coleta de dados pessoais/i);

    await setLgpdEnabled(sim, true);
    await generateBtn.click();

    const onText = (await pre.textContent()) ?? '';
    const onOrigemLine = onText.split('\n').find((line) => /Origem:/i.test(line)) ?? '';
    expect(onOrigemLine, 'When LGPD is ON, Origem must state Controladora').toMatch(/Controladora/i);

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-INPUTS-01: 3 optional browser-only inputs handle empty state, 280-char maxLength, XSS-safe rendering, and 0 outbound network requests', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    const extBefore = telemetry.snapshotExternalRequestCount();

    const generateBtn = sim.getByRole('button', { name: /gerar resumo/i });
    await generateBtn.click();

    const pre = sim.locator('pre').first();
    await expect(pre).toBeVisible();
    const emptyPre = (await pre.textContent()) ?? '';
    expect(emptyPre.length).toBeGreaterThan(40);
    expect(emptyPre).not.toMatch(/\bundefined\b|\bnull\b/i);

    const textInputs = sim.locator(
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])',
    );
    const textarea = sim.locator('textarea').first();
    expect(await textInputs.count()).toBe(2);
    await expect(textarea).toBeVisible();
    expect(await textarea.getAttribute('maxlength')).toBe('280');

    await textInputs.nth(0).fill('Ana <Padaria & Café>');
    await textInputs.nth(1).fill('Campinas/SP');
    const longResumo = 'X'.repeat(300);
    await textarea.fill(longResumo);
    const typedVal = await textarea.inputValue();
    expect(typedVal.length).toBeLessThanOrEqual(280);

    await generateBtn.click();
    const populatedPre = (await pre.textContent()) ?? '';
    expect(populatedPre).toContain('Ana <Padaria & Café>');
    expect(populatedPre).toContain('Campinas/SP');
    expect(await pre.locator('script, span, img').count()).toBe(0);

    const extAfter = telemetry.snapshotExternalRequestCount();
    expect(extAfter, 'Simulator interactions must trigger zero outbound network requests').toBe(
      extBefore,
    );

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-OUTPUT-01: §13.2/§8.1 disclaimers, Discord Canais Institucionais + Yuko Field path, .txt Blob download & clipboard equality', async ({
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
      await gotoReady(page, '/');
      const sim = await scrollAndHydrateSimulator(page);

      const simText = await sim.innerText();
      expect(simText).toMatch(/dados pessoais|PII|não inclua dados/i);
      expect(simText).toMatch(/triagem|SLA|prazo fixo/i);
      expect(simText).toMatch(/Canais Institucionais e Gerais/i);
      expect(simText).toMatch(/Yuko Field/i);
      expect(simText).not.toMatch(/#projetos-ativos|#conhecimento-tecnico/i);

      await sim.getByRole('button', { name: /gerar resumo/i }).click();
      const pre = sim.locator('pre:visible').first();
      await expect(pre).toBeVisible();
      const preText = (await pre.textContent()) ?? '';

      expect(preText).toMatch(/chore/i);
      expect(preText).toMatch(/5\s+dias\s+[úu]teis/i);
      expect(preText).toMatch(/Canais Institucionais e Gerais/i);
      expect(preText).not.toMatch(/regra\s*5d|>\s*5\s*dias|#projetos-ativos|#conhecimento-tecnico/i);

      // ALE-113 / ALE-114 / ALE-116: post-generation "O que acontece agora" & single next step (Microempresa)
      const whatNext = sim.locator('.sim-what-next');
      await expect(whatNext).toBeVisible();
      await expect(whatNext).toContainText(/O que acontece agora/i);
      await expect(whatNext).toContainText(/100% local/i);
      await expect(whatNext.locator('.sim-next-step-highlight')).toContainText(/Yuko Field/i);
      await expect(sim.locator('a[href="/manual/#termo"]').first()).toBeVisible();
      await expect(sim.locator('a[href="/manual/#glossario"]').first()).toBeVisible();
      await expect(sim.locator('a[href="/governanca/#privacidade"]').first()).toBeVisible();

      const downloadPromise = page.waitForEvent('download');
      await sim.getByRole('button', { name: /baixar.*\.txt|download/i }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.txt$/i);
      const downloadPath = await download.path();
      expect(downloadPath).not.toBeNull();
      const downloadedContent = await readFile(downloadPath as string, 'utf8');
      expect(downloadedContent.trim()).toBe(preText.trim());

      await sim.getByRole('button', { name: /copiar resumo/i }).click();
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText.trim()).toBe(preText.trim());

      // Check Desenvolvedor tab output formatting & tailored post-generation next step
      await sim.getByRole('tab', { name: /desenvolvedor/i }).click();
      await sim.getByRole('button', { name: /gerar resumo/i }).click();
      const devPre = sim.locator('pre:visible').first();
      await expect(devPre).toBeVisible();
      const devPreText = (await devPre.textContent()) ?? '';
      expect(devPreText).toContain('1 dev + 2+ pares');
      expect(devPreText).not.toContain('1 + 2+ pares');
      expect(devPreText).toMatch(/5\s+dias\s+[úu]teis/i);
      expect(devPreText).toMatch(/Canais Institucionais e Gerais/i);
      await expect(whatNext.locator('.sim-next-step-highlight')).toContainText(/Canais Institucionais e Gerais/i);

      await assertZeroRuntimeErrors(telemetry);
    } finally {
      await context.close();
    }
  });

  test('T5-SIM-MATRIX-01: direct /#simulador hydration & full 64-state company matrix + 3 dev roles conform to Termo v1.0 and CONF-01..08', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/#simulador');

    const sim = page.locator('#simulador');
    const generateBtn = sim.getByRole('button', { name: /gerar resumo/i });
    const pre = sim.locator('pre').first();

    // Verify hydration via direct deep-link without calling scrollIntoViewIfNeeded()
    await expect(async () => {
      await generateBtn.click();
      await expect(pre).toBeVisible({ timeout: 350 });
    }).toPass({ timeout: 10_000 });

    const bannedDynamicPattern =
      /\bzero\b|exatid[aã]o|blindagem|garantid[ao]s?|Do zero|regra d[eo]s 5 dias(?!\s+úteis)|regra\s*5d|>\s*5\s*dias|1 \+ 2\+ pares|basePriceMin|basePriceMax|rawMin|rawMax|N[íi]vel de custo|Gerar indica[çc][ãa]o|R\$\s*\d|\bNaN\b|\bundefined\b|\bnull\b/i;

    const assertStateClean = async (label: string): Promise<void> => {
      const meter = sim.locator('[role="meter"]');
      const ariaVal = (await meter.getAttribute('aria-valuenow')) ?? '';
      expect(['1', '2', '3', '4'], `${label} meter aria-valuenow`).toContain(ariaVal);

      const intervalStyle =
        (await sim.locator('.sim-meter-interval').getAttribute('style')) ?? '';
      expect(intervalStyle, `${label} .sim-meter-interval left %`).toMatch(/left:\s*[\d.]+%/i);
      expect(intervalStyle, `${label} .sim-meter-interval width %`).toMatch(/width:\s*[\d.]+%/i);

      const summaryText = (await pre.textContent()) ?? '';
      expect(summaryText.length, `${label} summary non-empty`).toBeGreaterThan(100);
      expect(summaryText, `${label} summary forbidden terms`).not.toMatch(bannedDynamicPattern);
    };

    const solutionButtons = sim.locator('.sim-solution-card');
    const solutionCount = await solutionButtons.count();
    expect(solutionCount).toBe(6);

    const scopes = [/^Essencial$/i, /^Completo$/i] as const;
    const situations = [
      { name: /^Projeto novo$/i, isResgate: false },
      { name: /^Evoluir$/i, isResgate: false },
      { name: /^Resgatar$/i, isResgate: true },
    ] as const;

    const { positiveBtn: lgpdOnBtn, negativeBtn: lgpdOffBtn } = await resolveLgpdControls(sim);
    let companyMatrixCount = 0;

    for (let sIdx = 0; sIdx < solutionCount; sIdx += 1) {
      const solBtn = solutionButtons.nth(sIdx);
      const solTitle = ((await solBtn.innerText()) || '').trim();
      const isResgateSolution = /^Resgate\b/i.test(solTitle);
      await solBtn.click();

      const novoBtn = sim.getByRole('button', { name: /^Projeto novo$/i });
      const evoluirBtn = sim.getByRole('button', { name: /^Evoluir$/i });
      if (isResgateSolution) {
        await expect(novoBtn).toBeDisabled();
        await expect(evoluirBtn).toBeDisabled();
      } else {
        await expect(novoBtn).toBeEnabled();
        await expect(evoluirBtn).toBeEnabled();
      }

      for (const scopePattern of scopes) {
        await sim.getByRole('button', { name: scopePattern }).click();
        for (const sit of situations) {
          if (isResgateSolution && !sit.isResgate) continue;
          await sim.getByRole('button', { name: sit.name }).click();

          for (const lgpdEnabled of [false, true]) {
            await (lgpdEnabled ? lgpdOnBtn : lgpdOffBtn).click();
            await assertStateClean(
              `empresa/${solTitle}/${scopePattern.source}/${sit.name.source}/lgpd=${String(lgpdEnabled)}`,
            );
            companyMatrixCount += 1;
          }
        }
      }
    }

    expect(companyMatrixCount).toBe(64);

    await sim.getByRole('tab', { name: /desenvolvedor/i }).click();
    for (const rolePattern of [/^Executar$/i, /^Revisar 2\+$/i, /^Apoiar$/i]) {
      await sim.getByRole('button', { name: rolePattern }).click();
      await assertStateClean(`desenvolvedor/${rolePattern.source}`);
    }

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T5-SIM-KBD-FALLBACK-01: solution arrow/Home/End nav, whitespace/Unicode preservation, clipboard fallback toast, and close-button focus return', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new Error('Clipboard denied')),
        },
      });
      document.execCommand = () => false;
    });

    const telemetry = await attachTelemetry(page);
    await gotoReady(page, '/');
    const sim = await scrollAndHydrateSimulator(page);

    // 1. Solution grid keyboard navigation
    const cards = sim.locator('.sim-solution-card');
    await cards.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(cards.nth(3)).toBeFocused();
    await page.keyboard.press('End');
    await expect(cards.nth(5)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(cards.first()).toBeFocused();

    // 2. Whitespace-only optional inputs omit optional summary lines cleanly
    const textInputs = sim.locator(
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])',
    );
    const textarea = sim.locator('textarea').first();
    await textInputs.nth(0).fill('   \t  ');
    await textInputs.nth(1).fill('   \t  ');
    await textarea.fill('   \t  ');

    const generateBtn = sim.getByRole('button', { name: /gerar resumo/i });
    await generateBtn.click();
    const pre = sim.locator('pre').first();
    await expect(pre).toBeVisible();
    const whitespaceSummary = (await pre.textContent()) ?? '';
    expect(whitespaceSummary).not.toContain('Contato / Empresa:');
    expect(whitespaceSummary).not.toContain('Cidade / Ramo:');
    expect(whitespaceSummary).not.toContain('Contexto informado:');

    // 3. Accented/Unicode/emoji input preserved across Microempresa -> Desenvolvedor switch
    await textInputs.nth(0).fill('Café São José 🚀 <script>');
    await textInputs.nth(1).fill('São Paulo · Varejo');
    await textarea.fill('Automação & revisão');

    await sim.getByRole('tab', { name: /desenvolvedor/i }).click();
    await expect(textInputs.nth(0)).toHaveValue('Café São José 🚀 <script>');
    await expect(textInputs.nth(1)).toHaveValue('São Paulo · Varejo');
    await expect(textarea).toHaveValue('Automação & revisão');

    const devSummary = (await pre.textContent()) ?? '';
    expect(devSummary).toContain('FICHA DE ATUAÇÃO NA REDE');
    expect(devSummary).toContain('Participante: Café São José 🚀 <script>');
    expect(devSummary).toContain('Stack principal: São Paulo · Varejo');
    expect(devSummary).toContain('Disponibilidade / Interesse: Automação & revisão');

    // 4. Clipboard fallback guidance toast when both Clipboard API and execCommand fail
    const copyBtn = sim.getByRole('button', { name: /copiar resumo/i });
    await copyBtn.click();
    await expect(page.locator('#toast')).toContainText(
      /pronta! Baixe o \.txt ou copie o resumo abaixo\./i,
    );
    await expect(copyBtn).not.toHaveText(/Copiado/i);

    // 5. Close (×) restores keyboard focus to Gerar resumo para triagem
    const closeBtn = sim.getByRole('button', { name: /fechar resumo gerado/i });
    await closeBtn.focus();
    await page.keyboard.press('Enter');
    await expect(pre).toHaveCount(0);
    await expect(generateBtn).toHaveAttribute('aria-expanded', 'false');
    await expect(generateBtn).toBeFocused();

    await assertZeroRuntimeErrors(telemetry);
  });

  test('T3-SIM-TRIAGE-01: optional /api/triagem/ in .sim-what-next requires LGPD consent, triggers 0 network requests on summary generation, and handles 200 protocol-only & 200 forwarded with fallback intact', async ({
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

      const observedNetworkUrls: string[] = [];
      page.on('request', (req) => {
        const url = req.url();
        if (!url.startsWith('data:') && !url.startsWith('blob:') && !url.startsWith('about:')) {
          observedNetworkUrls.push(url);
        }
      });

      const capturedPayloads: Array<{ method: string; body: Record<string, unknown> }> = [];
      let nextMode: 'protocol-only' | 'forwarded' = 'protocol-only';

      await page.route('**/api/triagem/', async (route) => {
        const req = route.request();
        const rawBody = req.postData() ?? '{}';
        const parsedBody = JSON.parse(rawBody) as Record<string, unknown>;
        capturedPayloads.push({ method: req.method(), body: parsedBody });

        if (nextMode === 'protocol-only') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json; charset=utf-8',
            headers: { 'Cache-Control': 'no-store' },
            body: JSON.stringify({
              ok: true,
              protocolId: 'YK-TRI-20261212-PROT01',
              mode: 'protocol-only',
              message:
                'Ficha validada com protocolo YK-TRI-20261212-PROT01. Nenhum encaminhamento externo automático está ativo neste ambiente.',
            }),
          });
          return;
        }

        await route.fulfill({
          status: 200,
          contentType: 'application/json; charset=utf-8',
          headers: { 'Cache-Control': 'no-store' },
          body: JSON.stringify({
            ok: true,
            protocolId: 'YK-TRI-20261212-FWD002',
            mode: 'forwarded',
            message:
              'Ficha validada e encaminhada para triagem com protocolo YK-TRI-20261212-FWD002.',
          }),
        });
      });

      await gotoReady(page, '/');
      const sim = await scrollAndHydrateSimulator(page);

      const textInputs = sim.locator(
        'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])',
      );
      await textInputs.nth(0).fill('Ana · Padaria Central');
      await sim.locator('textarea').first().fill('Vitrine institucional enxuta e horários.');

      const netCountBeforeGenerate = observedNetworkUrls.length;
      const extCountBeforeGenerate = telemetry.snapshotExternalRequestCount();

      await sim.getByRole('button', { name: /gerar resumo para triagem/i }).click();

      const whatNext = sim.locator('.sim-what-next');
      await expect(whatNext).toBeVisible();
      expect(
        observedNetworkUrls.length,
        'Initial summary generation must emit 0 network requests',
      ).toBe(netCountBeforeGenerate);
      expect(telemetry.snapshotExternalRequestCount()).toBe(extCountBeforeGenerate);
      expect(capturedPayloads).toHaveLength(0);

      const directTriage = whatNext.locator('.sim-direct-triage');
      await expect(directTriage).toBeVisible();
      await expect(directTriage).toContainText(/Envio direto opcional \(\/api\/triagem\)/i);

      const consentCheckbox = directTriage.locator('input[type="checkbox"]');
      const submitTriageBtn = directTriage.getByRole('button', {
        name: /Enviar ficha via \/api\/triagem/i,
      });
      const liveRegion = directTriage.locator('[role="status"][aria-live="polite"]');

      await expect(consentCheckbox).not.toBeChecked();
      await expect(submitTriageBtn).toBeDisabled();

      // Enable consent and submit -> 200 protocol-only
      await consentCheckbox.check();
      await expect(consentCheckbox).toBeChecked();
      await expect(submitTriageBtn).toBeEnabled();

      await submitTriageBtn.click();

      await expect(liveRegion).toHaveClass(/is-success/);
      await expect(liveRegion).toContainText('YK-TRI-20261212-PROT01');
      await expect(liveRegion).toContainText(/protocolo validado/i);
      await expect(liveRegion).toContainText(/Canais Institucionais e Gerais/i);
      await expect(liveRegion).toContainText(/Yuko Field/i);

      expect(capturedPayloads).toHaveLength(1);
      expect(capturedPayloads[0]?.method).toBe('POST');
      expect(capturedPayloads[0]?.body.profile).toBe('empresa');
      expect(capturedPayloads[0]?.body.lgpdConsent).toBe(true);
      expect(capturedPayloads[0]?.body.contactHint).toBe('Ana · Padaria Central');
      expect(String(capturedPayloads[0]?.body.categoryCode ?? '')).toMatch(/^YK-/);
      expect(String(capturedPayloads[0]?.body.summaryText ?? '')).toContain('SOLICITAÇÃO YUKO');

      // Switch perspective to Desenvolvedor -> active triage state resets; test 200 forwarded
      nextMode = 'forwarded';
      await sim.getByRole('tab', { name: /desenvolvedor/i }).click();
      await expect(liveRegion).not.toHaveClass(/is-success/);
      await expect(submitTriageBtn).toBeEnabled();

      await submitTriageBtn.click();

      await expect(liveRegion).toHaveClass(/is-success/);
      await expect(liveRegion).toContainText('YK-TRI-20261212-FWD002');
      await expect(liveRegion).toContainText(/encaminhado para triagem/i);
      await expect(liveRegion).toContainText(/sem prazo fixo publicado/i);

      expect(capturedPayloads).toHaveLength(2);
      expect(capturedPayloads[1]?.method).toBe('POST');
      expect(capturedPayloads[1]?.body.profile).toBe('dev');
      expect(capturedPayloads[1]?.body.lgpdConsent).toBe(true);
      expect(String(capturedPayloads[1]?.body.summaryText ?? '')).toContain(
        'FICHA DE ATUAÇÃO NA REDE',
      );

      // Verify permanent fallback (.txt + copy + Discord + Yuko Field) remains intact
      const preText = (await sim.locator('pre:visible').first().textContent()) ?? '';
      const downloadPromise = page.waitForEvent('download');
      await sim.getByRole('button', { name: /baixar resumo \(\.txt\)/i }).click();
      const download = await downloadPromise;
      const downloaded = await readFile((await download.path()) as string, 'utf8');
      expect(downloaded.trim()).toBe(preText.trim());

      await sim.getByRole('button', { name: /copiar resumo/i }).click();
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText.trim()).toBe(preText.trim());

      await expect(whatNext.locator(`a[href="${DISCORD_INVITE_URL}"]`)).toBeVisible();
      await expect(sim.locator('.sim-intake-guide')).toContainText(/Yuko Field/i);

      expect(telemetry.snapshotExternalRequestCount()).toBe(extCountBeforeGenerate);
      await assertZeroRuntimeErrors(telemetry);
    } finally {
      await context.close();
    }
  });

  test('T3-SIM-TRIAGE-02: /api/triagem/ handles 400 PII_DETECTED and 502 FORWARD_FAILED with accessible aria-live feedback and preserves .txt + copy + Discord/Yuko Field fallback', async ({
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

      let attempt = 0;
      await page.route('**/api/triagem/', async (route) => {
        attempt += 1;
        if (attempt === 1) {
          await route.fulfill({
            status: 400,
            contentType: 'application/json; charset=utf-8',
            headers: { 'Cache-Control': 'no-store' },
            body: JSON.stringify({
              ok: false,
              code: 'PII_DETECTED',
              message:
                'Dados sensíveis ou credenciais detectados (CPF). Remova CPF, RG, cartão, senhas ou chaves de acesso antes de enviar pela triagem.',
            }),
          });
          return;
        }

        await route.fulfill({
          status: 502,
          contentType: 'application/json; charset=utf-8',
          headers: { 'Cache-Control': 'no-store' },
          body: JSON.stringify({
            ok: false,
            code: 'FORWARD_FAILED',
            protocolId: 'YK-TRI-20261212-ERR502',
            message:
              'Não foi possível encaminhar automaticamente agora (protocolo YK-TRI-20261212-ERR502).',
          }),
        });
      });

      await gotoReady(page, '/');
      const sim = await scrollAndHydrateSimulator(page);

      const extCountBefore = telemetry.snapshotExternalRequestCount();

      await sim.getByRole('button', { name: /gerar resumo para triagem/i }).click();
      const whatNext = sim.locator('.sim-what-next');
      const directTriage = whatNext.locator('.sim-direct-triage');
      const consentCheckbox = directTriage.locator('input[type="checkbox"]');
      const submitTriageBtn = directTriage.getByRole('button', {
        name: /Enviar ficha via \/api\/triagem/i,
      });
      const liveRegion = directTriage.locator('[role="status"][aria-live="polite"]');

      await consentCheckbox.check();
      await submitTriageBtn.click();

      // 1. 400 PII_DETECTED feedback & fallback guidance
      await expect(liveRegion).toHaveClass(/is-error/);
      await expect(liveRegion).toContainText(/Envio direto não concluído \(PII_DETECTED\)/i);
      await expect(liveRegion).toContainText(/Dados sensíveis ou credenciais detectados \(CPF\)/i);
      await expect(liveRegion).toContainText(/Canais Institucionais e Gerais/i);
      await expect(liveRegion).toContainText(/Yuko Field/i);

      // Toggling checkbox resets previous error state cleanly
      await consentCheckbox.uncheck();
      await expect(submitTriageBtn).toBeDisabled();
      await expect(liveRegion).not.toHaveClass(/is-error/);

      // 2. Re-enable consent and submit -> 502 FORWARD_FAILED with protocolId preserved
      await consentCheckbox.check();
      await submitTriageBtn.click();

      await expect(liveRegion).toHaveClass(/is-error/);
      await expect(liveRegion).toContainText(/Envio direto não concluído \(FORWARD_FAILED\)/i);
      await expect(liveRegion).toContainText('YK-TRI-20261212-ERR502');
      await expect(liveRegion).toContainText(/Não foi possível encaminhar automaticamente agora/i);
      await expect(liveRegion).toContainText(/Canais Institucionais e Gerais/i);
      await expect(liveRegion).toContainText(/Yuko Field/i);

      // 3. Fallback (.txt download, clipboard copy, Discord & Yuko Field) remains functional after errors
      const preText = (await sim.locator('pre:visible').first().textContent()) ?? '';
      const downloadPromise = page.waitForEvent('download');
      await sim.getByRole('button', { name: /baixar resumo \(\.txt\)/i }).click();
      const download = await downloadPromise;
      const downloaded = await readFile((await download.path()) as string, 'utf8');
      expect(downloaded.trim()).toBe(preText.trim());

      await sim.getByRole('button', { name: /copiar resumo/i }).click();
      const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
      expect(clipboardText.trim()).toBe(preText.trim());

      await expect(whatNext.locator(`a[href="${DISCORD_INVITE_URL}"]`)).toBeVisible();
      await expect(whatNext.locator('.sim-next-step-highlight')).toContainText(/Yuko Field/i);

      // Verify runtime cleanliness allowing only the 2 mocked 400/502 /api/triagem/ responses
      expect(attempt).toBe(2);
      expect(telemetry.snapshotExternalRequestCount()).toBe(extCountBefore);
      expect(telemetry.pageErrors).toEqual([]);
      expect(telemetry.localRequestFailures).toEqual([]);
      expect(telemetry.externalRequestFailures).toEqual([]);
      expect(telemetry.fontCdnRequests).toEqual([]);
      expect(telemetry.cspConsoleViolations).toEqual([]);

      const unexpectedHttpErrors = telemetry.httpErrors.filter(
        (entry) =>
          !(entry.url.includes('/api/triagem/') && (entry.status === 400 || entry.status === 502)),
      );
      expect(unexpectedHttpErrors).toEqual([]);

      const unexpectedConsoleErrors = telemetry.consoleErrors.filter(
        (msg) =>
          !/Failed to load resource: the server responded with a status of (?:400|502)/i.test(msg),
      );
      expect(unexpectedConsoleErrors).toEqual([]);
    } finally {
      await context.close();
    }
  });
});
