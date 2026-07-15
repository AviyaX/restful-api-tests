import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { env } from '../config/environments';
import { requireApiAuth } from '../config/env.schema';
import { ApiClient } from '../api/api-client';
import { AuthApi } from '../api/auth.api';
import { ObjectsApi } from '../api/objects.api';
import { CollectionsApi } from '../api/collections.api';
import { QA_COLLECTION } from '../test-data/objects';

interface ApiWorkerFixtures {
  /** One APIRequestContext per worker. */
  apiRequestContext: APIRequestContext;
  /** JWT fetched once per worker (fast-path auth). */
  authToken: string;
}

interface ApiTestFixtures {
  /** No-auth client for public /objects. */
  publicClient: ApiClient;
  /** x-api-key client for /register and /login. */
  keyedClient: ApiClient;
  authApi: AuthApi;
  /** No-key auth client, for missing-key negatives. */
  publicAuthApi: AuthApi;
  /** Public objects client with auto-cleanup. */
  objectsApi: ObjectsApi;
  /** Authenticated collections client with auto-cleanup. */
  collectionsApi: CollectionsApi;
}

// Worker-scoped context + token keep us under the 100/day authenticated limit.
export const test = base.extend<ApiTestFixtures, ApiWorkerFixtures>({
  apiRequestContext: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.apiBaseURL });
      await use(context);
      await context.dispose();
    },
    { scope: 'worker' },
  ],

  authToken: [
    async ({ apiRequestContext }, use) => {
      const { apiKey, userEmail, userPassword } = requireApiAuth();
      const auth = new AuthApi(new ApiClient(apiRequestContext, { apiKey }));
      const { data } = await auth.login({ email: userEmail, password: userPassword });
      await use(data.token);
    },
    { scope: 'worker' },
  ],

  publicClient: async ({ apiRequestContext }, use) => {
    // Public /objects is rate limited to 50/day per IP; the key doesn't raise it.
    await use(new ApiClient(apiRequestContext));
  },

  keyedClient: async ({ apiRequestContext }, use) => {
    const { apiKey } = requireApiAuth();
    await use(new ApiClient(apiRequestContext, { apiKey }));
  },

  authApi: async ({ keyedClient }, use) => {
    await use(new AuthApi(keyedClient));
  },

  publicAuthApi: async ({ publicClient }, use) => {
    await use(new AuthApi(publicClient));
  },

  objectsApi: async ({ publicClient }, use) => {
    const created: string[] = [];
    const api = new ObjectsApi(publicClient, { onCreate: (id) => created.push(id) });
    await use(api);
    for (const id of created) {
      await api.removeQuietly(id);
    }
  },

  collectionsApi: async ({ keyedClient, authToken }, use) => {
    const created: string[] = [];
    const api = new CollectionsApi(keyedClient.withToken(authToken), QA_COLLECTION, {
      onCreate: (id) => created.push(id),
    });
    await use(api);
    for (const id of created) {
      await api.removeQuietly(id);
    }
  },
});

export { expect };
