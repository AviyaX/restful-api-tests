import { test, expect } from '../../fixtures/test.fixture';
import { requireUiAuth } from '../../config/env.schema';

test.describe('Sign-in page @ui', () => {
  // Login-flow tests must start unauthenticated.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('valid credentials sign the user in and reach the dashboard @e2e @smoke', async ({
    signInPage,
    dashboardPage,
    page,
  }) => {
    const { email, password } = requireUiAuth();

    await signInPage.goto();
    await signInPage.login(email, password);

    await expect(page).toHaveURL(/dashboard/);
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('invalid credentials do not sign the user in @regression', async ({
    signInPage,
    dashboardPage,
    page,
  }) => {
    const { email } = requireUiAuth();

    await signInPage.goto();
    await signInPage.login(email, 'this-is-the-wrong-password');

    await expect(page).not.toHaveURL(/dashboard/);
    await expect(dashboardPage.heading).toBeHidden();
  });

  test('submitting the empty form keeps the user on the sign-in page @regression', async ({
    signInPage,
    page,
  }) => {
    await signInPage.goto();
    await signInPage.submitButton.click();

    await expect(page).toHaveURL(/sign-in/);
    await expect(signInPage.emailInput).toBeVisible();
  });
});
