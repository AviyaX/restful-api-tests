import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures/test.fixture';

// axe scan; fails on serious/critical only. color-contrast is a known upstream
// issue on this third-party page, so it's disabled here — on an owned app we'd
// fix the CSS instead.
const KNOWN_UPSTREAM_RULES = ['color-contrast'];

test.describe('Accessibility @accessibility @ui', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('the sign-in page has no serious or critical WCAG A/AA violations', async ({ page }) => {
    await page.goto('/sign-in');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(KNOWN_UPSTREAM_RULES)
      .analyze();

    const blocking = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );

    expect(blocking, blocking.map((v) => `${v.id}: ${v.help}`).join('\n')).toEqual([]);
  });
});
