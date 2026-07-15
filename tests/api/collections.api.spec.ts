import { test, expect } from '../../fixtures/api.fixture';
import { QA_COLLECTION } from '../../test-data/objects';
import {
  buildObjectPayload,
  buildUpdatedObjectPayload,
} from '../../test-data/factories/object.factory';
import { expectObjectToMatchPayload } from '../../utils/assertions';

test.describe('Authenticated collections API @api @auth @regression', () => {
  // Single stepped test to keep authenticated usage low (100/day limit).
  test('performs the full CRUD lifecycle on a collection object @smoke @e2e', async ({
    collectionsApi,
  }) => {
    const payload = buildObjectPayload();
    const updatedPayload = buildUpdatedObjectPayload(payload);

    const created = await test.step('create object', async () => {
      const { status, data } = await collectionsApi.create(payload);
      expect(status).toBe(200);
      expectObjectToMatchPayload(data, payload);
      return data;
    });

    await test.step('get object', async () => {
      const { data } = await collectionsApi.get(created.id);
      expect(data.id).toBe(created.id);
      expectObjectToMatchPayload(data, payload);
    });

    await test.step('update object', async () => {
      const { data } = await collectionsApi.update(created.id, updatedPayload);
      expect(data.name).toBe(updatedPayload.name);
      expect(data.data).toMatchObject(updatedPayload.data!);
    });

    await test.step('delete object', async () => {
      const del = await collectionsApi.remove(created.id);
      expect(del.data.message).toContain(created.id);
    });
  });

  test('rejects an authenticated request without a JWT (401)', async ({ keyedClient }) => {
    // x-api-key present but no Bearer token.
    const res = await keyedClient.get(`/collections/${QA_COLLECTION}/objects?auth-type=jwt`);
    expect(res.status).toBe(401);
  });
});
