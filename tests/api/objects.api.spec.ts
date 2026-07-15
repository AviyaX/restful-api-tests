import { test, expect } from '../../fixtures/api.fixture';
import { ApiClient } from '../../api/api-client';
import { ObjectsApi } from '../../api/objects.api';
import {
  buildObjectPayload,
  buildUpdatedObjectPayload,
} from '../../test-data/factories/object.factory';
import { expectNonEmptyArray, expectObjectToMatchPayload } from '../../utils/assertions';
import { ApiErrorSchema } from '../../schemas/object.schema';

test.describe('Public /objects API @api', () => {
  // Serial CRUD on one shared object. Non-tracking client in beforeAll so the
  // per-test cleanup fixture doesn't delete it between steps.
  test.describe.serial('Required CRUD lifecycle @smoke @regression', () => {
    const payload = buildObjectPayload();
    const updatedPayload = buildUpdatedObjectPayload(payload);
    let api: ObjectsApi;
    let createdId: string | undefined;

    test.beforeAll(({ apiRequestContext }) => {
      api = new ObjectsApi(new ApiClient(apiRequestContext));
    });

    test.afterAll(async () => {
      if (createdId) await api.removeQuietly(createdId);
    });

    test('1) GET returns the list of all objects', async () => {
      const { status, data } = await api.list();
      expect(status).toBe(200);
      expectNonEmptyArray(data, 'objects');
      for (const obj of data) {
        expect(obj.id, 'each object has an id').toBeTruthy();
        expect(typeof obj.name).toBe('string');
      }
    });

    test('2) POST adds a new object', async () => {
      const { status, data } = await test.step('create object', () => api.create(payload));

      expect(status).toBe(200);
      expectObjectToMatchPayload(data, payload);
      expect(data.createdAt, 'created object has a createdAt timestamp').toBeDefined();
      createdId = data.id;
    });

    test('3) GET returns the single object by the created id', async () => {
      expect(createdId, 'id from the POST step').toBeDefined();
      const { data } = await api.get(createdId!);
      expect(data.id).toBe(createdId);
      expectObjectToMatchPayload(data, payload);
    });

    test('4) PUT updates the created object', async () => {
      const { data } = await api.update(createdId!, updatedPayload);
      expect(data.id).toBe(createdId);
      expect(data.name).toBe(updatedPayload.name);
      expect(data.data).toMatchObject(updatedPayload.data!);
      expect(data.updatedAt, 'updated object has an updatedAt timestamp').toBeDefined();
    });

    test('5) DELETE removes the object and a subsequent GET returns 404', async () => {
      const del = await api.remove(createdId!);
      expect(del.data.message).toContain(createdId!);

      const missing = await api.getRaw(createdId!);
      expect(missing.status).toBe(404);
      expect(ApiErrorSchema.parse(missing.data).error).toContain(createdId!);
      createdId = undefined; // already deleted; skip afterAll cleanup
    });
  });

  test.describe('Additional coverage @regression', () => {
    test('PATCH updates only the provided fields and preserves the rest', async ({
      objectsApi,
    }) => {
      const base = buildObjectPayload({ data: { color: 'Silver', capacity: '256 GB' } });
      const { data: created } = await objectsApi.create(base);

      const { data: patched } = await objectsApi.patch(created.id, { name: 'Patched Name' });

      expect(patched.name).toBe('Patched Name');
      expect(patched.data).toMatchObject({ color: 'Silver', capacity: '256 GB' });
    });

    test('GET supports filtering by multiple ids', async ({ objectsApi }) => {
      const first = await objectsApi.create(buildObjectPayload());
      const second = await objectsApi.create(buildObjectPayload());

      const { data } = await objectsApi.listByIds([first.data.id, second.data.id]);
      const ids = data.map((o) => o.id);

      expect(data).toHaveLength(2);
      expect(ids).toEqual(expect.arrayContaining([first.data.id, second.data.id]));
    });

    test('GET a non-existent object returns 404 with an error message', async ({ objectsApi }) => {
      const res = await objectsApi.getRaw('does-not-exist-999999');
      expect(res.status).toBe(404);
      expect(ApiErrorSchema.parse(res.data).error).toContain('does-not-exist-999999');
    });

    test('a created object conforms to the RestObject schema', async ({ objectsApi }) => {
      // create() already validates via Zod; assert the shape explicitly here.
      const { data } = await objectsApi.create(buildObjectPayload());
      expect(data).toMatchObject({ id: expect.any(String), name: expect.any(String) });
      expect(data.data).toBeTruthy();
    });
  });
});
