import { ApiClient, ApiResult } from './api-client';
import {
  DeleteMessageSchema,
  RestObjectListSchema,
  RestObjectSchema,
} from '../schemas/object.schema';
import type { ObjectPayload, RestObject } from '../models/object.model';

interface ObjectsApiOptions {
  /** Called with each created id, for cleanup. */
  onCreate?: (id: string) => void;
}

/** Public /objects endpoints. Actions only; assertions live in tests. */
export class ObjectsApi {
  constructor(
    private readonly client: ApiClient,
    private readonly options: ObjectsApiOptions = {},
  ) {}

  list(): Promise<ApiResult<RestObject[]>> {
    return this.client.get('/objects', { schema: RestObjectListSchema, expectStatus: 200 });
  }

  listByIds(ids: string[]): Promise<ApiResult<RestObject[]>> {
    const query = ids.map((id) => `id=${encodeURIComponent(id)}`).join('&');
    return this.client.get(`/objects?${query}`, {
      schema: RestObjectListSchema,
      expectStatus: 200,
    });
  }

  get(id: string): Promise<ApiResult<RestObject>> {
    return this.client.get(`/objects/${id}`, { schema: RestObjectSchema, expectStatus: 200 });
  }

  /** GET without status assertion, for 404 checks. */
  getRaw(id: string): Promise<ApiResult<unknown>> {
    return this.client.get(`/objects/${id}`);
  }

  async create(payload: ObjectPayload): Promise<ApiResult<RestObject>> {
    const result = await this.client.post('/objects', {
      data: payload,
      schema: RestObjectSchema,
      expectStatus: 200,
    });
    this.options.onCreate?.(result.data.id);
    return result;
  }

  update(id: string, payload: ObjectPayload): Promise<ApiResult<RestObject>> {
    return this.client.put(`/objects/${id}`, {
      data: payload,
      schema: RestObjectSchema,
      expectStatus: 200,
    });
  }

  patch(id: string, partial: Partial<ObjectPayload>): Promise<ApiResult<RestObject>> {
    return this.client.patch(`/objects/${id}`, {
      data: partial,
      schema: RestObjectSchema,
      expectStatus: 200,
    });
  }

  remove(id: string): Promise<ApiResult<{ message: string }>> {
    return this.client.delete(`/objects/${id}`, {
      schema: DeleteMessageSchema,
      expectStatus: 200,
    });
  }

  /** Teardown delete; ignores errors (object may already be gone). */
  async removeQuietly(id: string): Promise<void> {
    await this.client.delete(`/objects/${id}`);
  }
}
