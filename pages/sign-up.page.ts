import { Locator, Page } from '@playwright/test';
import { CookieConsent } from './components/cookie-consent.component';
import { HeaderComponent } from './components/header.component';

export interface SignUpFormData {
  email: string;
  name: string;
  password: string;
  repeatPassword?: string;
}

/** Sign-up page. */
export class SignUpPage {
  readonly header: HeaderComponent;
  private readonly cookies: CookieConsent;

  readonly emailInput: Locator;
  readonly nameInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly createAccountButton: Locator;
  /** Inline validation shown when the two passwords differ. */
  readonly passwordMismatchError: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.cookies = new CookieConsent(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email Address' });
    this.nameInput = page.getByRole('textbox', { name: 'Your Name' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.repeatPasswordInput = page.getByRole('textbox', { name: 'Repeat your password' });
    this.createAccountButton = page.getByRole('button', { name: 'Create Account' });
    this.passwordMismatchError = page.getByText(/passwords do not match/i);
  }

  async goto(): Promise<void> {
    await this.page.goto('/sign-up');
    await this.cookies.acceptIfPresent();
  }

  async fillForm(data: SignUpFormData): Promise<void> {
    await this.emailInput.fill(data.email);
    await this.nameInput.fill(data.name);
    await this.passwordInput.fill(data.password);
    await this.repeatPasswordInput.fill(data.repeatPassword ?? data.password);
  }

  async submit(): Promise<void> {
    await this.createAccountButton.click();
  }
}
