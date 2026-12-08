import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export type AxeAnalysis = Awaited<ReturnType<AxeBuilder['analyze']>>;

export const DEFAULT_WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const;

export async function runAxeAudit(
  page: Page,
  options?: {
    include?: readonly string[];
    exclude?: readonly string[];
    tags?: readonly string[];
  },
): Promise<AxeAnalysis> {
  let builder = new AxeBuilder({ page }).withTags([...(options?.tags ?? DEFAULT_WCAG_TAGS)]);

  if (options?.include) {
    for (const selector of options.include) {
      builder = builder.include(selector);
    }
  }
  if (options?.exclude) {
    for (const selector of options.exclude) {
      builder = builder.exclude(selector);
    }
  }

  return builder.analyze();
}

export function formatAxeViolations(violations: AxeAnalysis['violations']): string {
  if (violations.length === 0) {
    return 'No accessibility violations.';
  }

  return violations
    .map((violation) => {
      const impact = violation.impact ?? 'unknown';
      const nodesSummary = violation.nodes
        .slice(0, 5)
        .map((node) => {
          const targets = node.target.map((part) => String(part)).join(' ');
          return `    - target: ${targets}\n      summary: ${node.failureSummary ?? node.html}`;
        })
        .join('\n');
      return `[${impact}] ${violation.id}: ${violation.help} (${violation.helpUrl})\n${nodesSummary}`;
    })
    .join('\n\n');
}

export async function assertZeroAxeViolations(
  page: Page,
  contextLabel: string,
  options?: {
    include?: readonly string[];
    exclude?: readonly string[];
    tags?: readonly string[];
  },
): Promise<void> {
  const analysis = await runAxeAudit(page, options);
  expect(
    analysis.violations,
    `Axe WCAG violations in ${contextLabel}:\n${formatAxeViolations(analysis.violations)}`,
  ).toEqual([]);
}

export async function assertNoHorizontalOverflow(page: Page, contextLabel: string): Promise<void> {
  const report = await page.evaluate(() => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const offenders: Array<{ tag: string; id: string; cls: string; right: number; left: number }> = [];

    if (scrollWidth > innerWidth) {
      const elements = document.querySelectorAll('body *');
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right > innerWidth + 1 || rect.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            id: el.id,
            cls: typeof el.className === 'string' ? el.className.slice(0, 80) : '',
            right: Math.round(rect.right),
            left: Math.round(rect.left),
          });
          if (offenders.length >= 8) break;
        }
      }
    }

    return { innerWidth, scrollWidth, offenders };
  });

  expect(
    report.scrollWidth,
    `Horizontal overflow detected in ${contextLabel}: scrollWidth=${report.scrollWidth} > innerWidth=${report.innerWidth}; offenders=${JSON.stringify(report.offenders)}`,
  ).toBeLessThanOrEqual(report.innerWidth);
}

export async function assertWcagTargetSizes(
  page: Page,
  options?: {
    contextLabel?: string;
    minSizePx?: number;
    largeControlSelectors?: readonly string[];
    minLargeHeightPx?: number;
  },
): Promise<void> {
  const contextLabel = options?.contextLabel ?? page.url();
  const minSizePx = options?.minSizePx ?? 24;
  const minLargeHeightPx = options?.minLargeHeightPx ?? 40;
  const largeSelectors = options?.largeControlSelectors ?? [];

  const audit = await page.evaluate(
    ({ minPx, minLargePx, largeSels }) => {
      const selector = [
        'a[href]',
        'button',
        'input:not([type="hidden"])',
        'select',
        'textarea',
        'summary',
        '[role="button"]',
        '[role="tab"]',
        '[role="link"]',
      ].join(', ');

      const failures: Array<{ desc: string; width: number; height: number }> = [];
      const largeFailures: Array<{ selector: string; desc: string; width: number; height: number }> = [];

      const describe = (el: Element): string => {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
        const aria = el.getAttribute('aria-label') ?? '';
        return `${tag}${id} "${aria || text}"`;
      };

      const isHiddenByOpacity = (node: Element): boolean => {
        let cur: Element | null = node;
        while (cur) {
          if (Number.parseFloat(window.getComputedStyle(cur).opacity) === 0) {
            return true;
          }
          cur = cur.parentElement;
        }
        return false;
      };

      const elements = document.querySelectorAll(selector);
      for (const el of elements) {
        const style = window.getComputedStyle(el);
        if (
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          isHiddenByOpacity(el)
        ) {
          continue;
        }
        if (el.closest('[aria-hidden="true"]')) {
          continue;
        }
        const detailsAncestor = el.closest('details');
        if (detailsAncestor && !detailsAncestor.open && !el.closest('summary')) {
          continue;
        }

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
          continue;
        }

        const isVisuallyHiddenSkip =
          (rect.width <= 2 || rect.height <= 2) &&
          (el.classList.contains('skip-link') ||
            style.clip === 'rect(0px, 0px, 0px, 0px)' ||
            style.clipPath.includes('50%'));
        if (isVisuallyHiddenSkip) {
          continue;
        }

        // WCAG 2.5.8 Inline Exception: links flowing inline inside prose sentences outside nav/footer.
        const inNavOrFooter = Boolean(el.closest('nav, footer'));
        const inProseParagraph = !inNavOrFooter && Boolean(el.closest('p, dd, blockquote'));
        const inNonNavProseList = !inNavOrFooter && Boolean(el.closest('li'));
        const isInlineProseLink =
          el.tagName === 'A' &&
          style.display === 'inline' &&
          (inProseParagraph || inNonNavProseList);
        if (isInlineProseLink) {
          continue;
        }

        if (rect.width < minPx - 0.5 || rect.height < minPx - 0.5) {
          failures.push({
            desc: describe(el),
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
          });
        }
      }

      const missingLargeSelectors: string[] = [];
      for (const sel of largeSels) {
        const matches = document.querySelectorAll(sel);
        let visibleCount = 0;
        for (const el of matches) {
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || isHiddenByOpacity(el)) {
            continue;
          }
          if (el.closest('[aria-hidden="true"]')) {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;
          visibleCount += 1;
          if (rect.width < minLargePx - 0.5 || rect.height < minLargePx - 0.5) {
            largeFailures.push({
              selector: sel,
              desc: describe(el),
              width: Math.round(rect.width * 10) / 10,
              height: Math.round(rect.height * 10) / 10,
            });
          }
        }
        if (matches.length === 0 || visibleCount === 0) {
          missingLargeSelectors.push(sel);
        }
      }

      return { failures, largeFailures, missingLargeSelectors };
    },
    { minPx: minSizePx, minLargePx: minLargeHeightPx, largeSels: largeSelectors },
  );

  expect(
    audit.failures,
    `WCAG 2.5.8 target size (<${minSizePx}px) failures in ${contextLabel}: ${JSON.stringify(audit.failures)}`,
  ).toEqual([]);

  expect(
    audit.missingLargeSelectors,
    `Expected largeControlSelectors to match visible elements in ${contextLabel}: ${JSON.stringify(audit.missingLargeSelectors)}`,
  ).toEqual([]);

  expect(
    audit.largeFailures,
    `Large touch-target (<${minLargeHeightPx}px width/height) failures in ${contextLabel}: ${JSON.stringify(audit.largeFailures)}`,
  ).toEqual([]);
}
