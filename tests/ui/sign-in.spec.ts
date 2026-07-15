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
    // The authenticated dashboard exposes the account's API key section...
    await expect(dashboardPage.apiKeyHeading).toBeVisible();
    // ...and no login error is shown on success.
    await expect(signInPage.errorMessage).toBeHidden();
  });

  test('invalid credentials keep the user out and show an error @regression', async ({
    signInPage,
    dashboardPage,
    page,
  }) => {
    const { email } = requireUiAuth();

    await signInPage.goto();
    await signInPage.login(email, 'this-is-the-wrong-password');

    await expect(page).not.toHaveURL(/dashboard/);
    await expect(page).toHaveURL(/sign-in/);
    await expect(dashboardPage.heading).toBeHidden();
    // A clear error is surfaced to the user.
    await expect(signInPage.errorMessage).toBeVisible();
    await expect(signInPage.errorMessage).toContainText(/invalid login or password/i);
    // The email is preserved so the user can retry.
    await expect(signInPage.emailInput).toHaveValue(email);
  });

  test('submitting the empty form keeps the user on the sign-in page @regression', async ({
    signInPage,
    dashboardPage,
    page,
  }) => {
    await signInPage.goto();
    await signInPage.submitButton.click();

    await expect(page).toHaveURL(/sign-in/);
    await expect(page).not.toHaveURL(/dashboard/);
    await expect(dashboardPage.heading).toBeHidden();
    await expect(signInPage.emailInput).toBeVisible();
    await expect(signInPage.emailInput).toHaveValue('');
    // Native constraint validation blocks the submit for the required fields.
    await expect(signInPage.emailInput).toHaveJSProperty('validity.valid', false);
    await expect(signInPage.passwordInput).toHaveJSProperty('validity.valid', false);
    // No server error is shown — the form never submitted.
    await expect(signInPage.errorMessage).toBeHidden();
  });
});
