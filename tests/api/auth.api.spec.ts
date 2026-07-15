import { test, expect } from '../../fixtures/api.fixture';
import { buildUser } from '../../test-data/factories/user.factory';
import { requireApiAuth } from '../../config/env.schema';

// A JWT is three base64url segments separated by dots.
const JWT_REGEX = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

test.describe('Authentication API @api @auth @regression', () => {
  test('registers a new user and returns a JWT @smoke', async ({ authApi }) => {
    const user = buildUser();

    const { status, data } = await authApi.register(user);

    expect(status).toBe(200);
    expect(data.token).toMatch(JWT_REGEX);
    expect(data.tokenType).toBe('Bearer');
    expect(data.expiresIn).toBe(3600);
    expect(data.user.id).toMatch(UUID_REGEX);
    expect(data.user.email).toBe(user.email);
    expect(data.user.name).toBe(user.name);
    // The response must never echo the submitted password back.
    expect(JSON.stringify(data)).not.toContain(user.password);
  });

  test('logs in an existing user and returns a JWT @smoke', async ({ authApi }) => {
    const { userEmail, userPassword } = requireApiAuth();

    const { status, data } = await authApi.login({ email: userEmail, password: userPassword });

    expect(status).toBe(200);
    expect(data.token).toMatch(JWT_REGEX);
    expect(data.tokenType).toBe('Bearer');
    expect(data.expiresIn).toBeGreaterThan(0);
    expect(data.user.id).toMatch(UUID_REGEX);
    expect(data.user.email).toBe(userEmail);
    expect(data.user.name).toBeTruthy();
    expect(JSON.stringify(data)).not.toContain(userPassword);
  });

  test('rejects login with an incorrect password (401)', async ({ authApi }) => {
    const { userEmail } = requireApiAuth();

    const res = await authApi.loginRaw({ email: userEmail, password: 'definitely-wrong-password' });

    expect(res.status).toBe(401);
    // No token is issued on a failed login.
    expect(JSON.stringify(res.data)).not.toMatch(JWT_REGEX);
  });

  test('rejects login for an unknown user (401)', async ({ authApi }) => {
    const res = await authApi.loginRaw({
      email: `no-such-user-${Date.now()}@example.com`,
      password: 'irrelevant-Passw0rd!',
    });

    expect(res.status).toBe(401);
    expect(JSON.stringify(res.data)).not.toMatch(JWT_REGEX);
  });

  test('rejects a request that is missing the API key (403)', async ({ publicAuthApi }) => {
    const res = await publicAuthApi.loginRaw({
      email: 'nobody@example.com',
      password: 'irrelevant',
    });

    expect(res.status).toBe(403);
    // An unauthorized request must not return a token either.
    expect(JSON.stringify(res.data)).not.toMatch(JWT_REGEX);
  });
});
