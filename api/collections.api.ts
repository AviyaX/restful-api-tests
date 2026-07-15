import { ApiClient, ApiResult } from './api-client';
import {
  DeleteMessageSchema,
  RestObjectListSchema,
  RestObjectSchema,
} from '../schemas/object.schema';
import type { ObjectPayload, RestObject } from '../models/object.model';

interface CollectionsApiOptions {
  onCreate?: (id: string) => void;
}

/** Authenticated /collections endpoints. Needs x-api-key + Bearer JWT via ?auth-type=jwt. */
export class CollectionsApi {
  private readonly base: string;
  private static readonly AUTH_QUERY = 'auth-type=jwt';

  constructor(
    private readonly client: ApiClient,
    collection: string,
    private readonly options: CollectionsApiOptions = {},
  ) {
    this.base = `/collections/${collection}/objects`;
  }

  list(): Promise<ApiResult<RestObject[]>> {
    return this.client.get(`${this.base}?${CollectionsApi.AUTH_QUERY}`, {
      schema: RestObjectListSchema,
      expectStatus: 200,
    });
  }

  get(id: string): Promise<ApiResult<RestObject>> {
    return this.client.get(`${this.base}/${id}?${CollectionsApi.AUTH_QUERY}`, {
      schema: RestObjectSchema,
      expectStatus: 200,
    });
  }

  async create(payload: ObjectPayload): Promise<ApiResult<RestObject>> {
    const result = await this.client.post(`${this.base}?${CollectionsApi.AUTH_QUERY}`, {
      data: payload,
      schema: RestObjectSchema,
      expectStatus: 200,
    });
    this.options.onCreate?.(result.data.id);
    return result;
  }

  update(id: string, payload: ObjectPayload): Promise<ApiResult<RestObject>> {
    return this.client.put(`${this.base}/${id}?${CollectionsApi.AUTH_QUERY}`, {
      data: payload,
      schema: RestObjectSchema,
      expectStatus: 200,
    });
  }

  remove(id: string): Promise<ApiResult<{ message: string }>> {
    return this.client.delete(`${this.base}/${id}?${CollectionsApi.AUTH_QUERY}`, {
      schema: DeleteMessageSchema,
      expectStatus: 200,
    });
  }

  async removeQuietly(id: string): Promise<void> {
    await this.client.delete(`${this.base}/${id}?${CollectionsApi.AUTH_QUERY}`);
  }
}
