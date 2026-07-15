import { test as setup, expect } from '@playwright/test';
import { SignInPage } from '../../pages/sign-in.page';
import { DashboardPage } from '../../pages/dashboard.page';
import { requireUiAuth } from '../../config/env.schema';
import { env } from '../../config/environments';

// Log in via UI once and save storageState for the ui-chromium project.
setup('authenticate via UI and persist storage state', async ({ page }) => {
  const { email, password } = requireUiAuth();

  const signIn = new SignInPage(page);
  await signIn.goto();
  await signIn.login(email, password);

  const dashboard = new DashboardPage(page);
  await expect(dashboard.heading).toBeVisible();
  await expect(dashboard.apiKeyHeading).toBeVisible();

  await page.context().storageState({ path: env.storageStatePath });
});
