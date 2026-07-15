import { test, expect } from '../../fixtures/api.fixture';
import { buildUser } from '../../test-data/factories/user.factory';
import { requireApiAuth } from '../../config/env.schema';

test.describe('Authentication API @api @auth @regression', () => {
  test('registers a new user and returns a JWT @smoke', async ({ authApi }) => {
    const user = buildUser();

    const { status, data } = await authApi.register(user);

    expect(status).toBe(200);
    expect(data.token).toBeTruthy();
    expect(data.tokenType).toBe('Bearer');
    expect(data.expiresIn).toBeGreaterThan(0);
    expect(data.user.email).toBe(user.email);
    expect(data.user.name).toBe(user.name);
  });

  test('logs in an existing user and returns a JWT @smoke', async ({ authApi }) => {
    const { userEmail, userPassword } = requireApiAuth();

    const { data } = await authApi.login({ email: userEmail, password: userPassword });

    expect(data.token).toBeTruthy();
    expect(data.user.email).toBe(userEmail);
  });

  test('rejects login with an incorrect password (401)', async ({ authApi }) => {
    const { userEmail } = requireApiAuth();

    const res = await authApi.loginRaw({ email: userEmail, password: 'definitely-wrong-password' });

    expect(res.status).toBe(401);
  });

  test('rejects a request that is missing the API key (403)', async ({ publicAuthApi }) => {
    const res = await publicAuthApi.loginRaw({
      email: 'nobody@example.com',
      password: 'irrelevant',
    });

    expect(res.status).toBe(403);
  });
});
