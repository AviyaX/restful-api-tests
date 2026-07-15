import { test, expect } from '../../fixtures/test.fixture';
import { ApiClient } from '../../api/api-client';
import { AuthApi } from '../../api/auth.api';
import { requireApiAuth } from '../../config/env.schema';

// The dashboard doesn't render objects, so we verify the available cross-surface
// contract: the API key shown in the UI actually authorizes API calls.
test.describe('UI + API integration @e2e', () => {
  test('the API key shown in the dashboard authorizes an API login', async ({
    dashboardPage,
    apiRequestContext,
  }) => {
    const apiKey = await test.step('read API key from the UI', async () => {
      await dashboardPage.goto();
      const key = await dashboardPage.getApiKey();
      expect(key).toMatch(/^[0-9a-f-]{36}$/i);
      return key;
    });

    await test.step('use the key to authenticate against the API', async () => {
      const { userEmail, userPassword } = requireApiAuth();
      const auth = new AuthApi(new ApiClient(apiRequestContext, { apiKey }));
      const { data } = await auth.login({ email: userEmail, password: userPassword });

      expect(data.token).toBeTruthy();
      expect(data.user.email).toBe(userEmail);
    });
  });
});
