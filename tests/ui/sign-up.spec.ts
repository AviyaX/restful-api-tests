import { test, expect } from '../../fixtures/test.fixture';
import { buildUser } from '../../test-data/factories/user.factory';

test.describe('Sign-up page @ui @regression', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('renders all registration fields', async ({ signUpPage }) => {
    await signUpPage.goto();

    await expect(signUpPage.emailInput).toBeVisible();
    await expect(signUpPage.nameInput).toBeVisible();
    await expect(signUpPage.passwordInput).toBeVisible();
    await expect(signUpPage.repeatPasswordInput).toBeVisible();
    await expect(signUpPage.createAccountButton).toBeVisible();
    await expect(signUpPage.createAccountButton).toBeEnabled();
  });

  test('does not complete registration when the passwords do not match', async ({
    signUpPage,
    page,
  }) => {
    const user = buildUser();

    await signUpPage.goto();
    await signUpPage.fillForm({
      email: user.email,
      name: user.name,
      password: user.password,
      repeatPassword: 'a-different-Passw0rd!',
    });
    await signUpPage.submit();

    // Successful registration redirects to /sign-in; a mismatch stays put...
    await expect(page).not.toHaveURL(/sign-in/);
    await expect(page).toHaveURL(/sign-up/);
    // ...and an inline validation message explains why.
    await expect(signUpPage.passwordMismatchError).toBeVisible();
    await expect(signUpPage.passwordMismatchError).toContainText(/passwords do not match/i);
  });

  test('does not submit an empty form', async ({ signUpPage, page }) => {
    await signUpPage.goto();
    await signUpPage.createAccountButton.click();

    await expect(page).toHaveURL(/sign-up/);
    await expect(page).not.toHaveURL(/sign-in/);
    // Native constraint validation blocks the submit.
    await expect(signUpPage.emailInput).toHaveJSProperty('validity.valid', false);
  });
});
