import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from './components/header.component';

const UUID_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** Authenticated dashboard page. */
export class DashboardPage {
  readonly header: HeaderComponent;

  readonly heading: Locator;
  readonly apiKeyHeading: Locator;
  readonly apiKeyValue: Locator;
  readonly showKeyButton: Locator;
  readonly copyKeyButton: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.apiKeyHeading = page.getByRole('heading', { name: 'API Key' });
    this.apiKeyValue = page.locator('code');
    this.showKeyButton = page.getByRole('button', { name: 'Show key' });
    this.copyKeyButton = page.getByRole('button', { name: 'Copy API key' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
  }

  /** Read the UUID API key from the dashboard. */
  async getApiKey(): Promise<string> {
    const text = (await this.apiKeyValue.innerText()).trim();
    const match = text.match(UUID_REGEX);
    return match ? match[0] : text;
  }
}
