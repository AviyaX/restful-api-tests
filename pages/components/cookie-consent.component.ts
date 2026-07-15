import { Locator, Page } from '@playwright/test';

/** Cookie-consent banner. */
export class CookieConsent {
  private readonly acceptButton: Locator;

  constructor(page: Page) {
    this.acceptButton = page.getByRole('button', { name: 'Accept cookies' });
  }

  /** Accept the banner if shown. */
  async acceptIfPresent(): Promise<void> {
    if (await this.acceptButton.isVisible().catch(() => false)) {
      await this.acceptButton.click();
    }
  }
}
