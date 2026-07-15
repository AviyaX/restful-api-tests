import { Locator, Page } from '@playwright/test';
import { CookieConsent } from './components/cookie-consent.component';
import { HeaderComponent } from './components/header.component';

/** Sign-in page. */
export class SignInPage {
  readonly header: HeaderComponent;
  private readonly cookies: CookieConsent;

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly alert: Locator;
  /** Inline error shown on failed login ("Invalid login or password"). */
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.cookies = new CookieConsent(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email Address' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    // Scope to the form; the header also has a "Sign In" button.
    this.submitButton = page.locator('form').getByRole('button', { name: 'Sign In' });
    this.alert = page.getByRole('alert');
    this.errorMessage = page.getByText(/invalid login or password/i);
  }

  async goto(): Promise<void> {
    await this.page.goto('/sign-in');
    await this.cookies.acceptIfPresent();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async alertText(): Promise<string> {
    return (await this.alert.textContent())?.trim() ?? '';
  }
}
