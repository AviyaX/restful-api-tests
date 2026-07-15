import { test, expect } from '../../fixtures/test.fixture';

// Uses the stored session from setup.
test.describe('Dashboard @ui @e2e', () => {
  test('displays the API key for the authenticated user @smoke', async ({ dashboardPage }) => {
    await dashboardPage.goto();

    await expect(dashboardPage.heading).toBeVisible();
    await expect(dashboardPage.apiKeyHeading).toBeVisible();

    const apiKey = await dashboardPage.getApiKey();
    expect(apiKey).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });
});
