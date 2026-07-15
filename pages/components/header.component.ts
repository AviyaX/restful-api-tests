import { Locator, Page } from '@playwright/test';

/** Site header / nav. */
export class HeaderComponent {
  readonly homeLink: Locator;
  readonly signInButton: Locator;
  readonly accountMenu: Locator;

  constructor(page: Page) {
    this.homeLink = page.getByRole('link', { name: 'RESTful API' });
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.accountMenu = page.getByRole('button', { name: 'account menu' });
  }

  /** Account menu only appears when signed in. */
  async isAuthenticated(): Promise<boolean> {
    return this.accountMenu.isVisible().catch(() => false);
  }
}
