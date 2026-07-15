import { ApiClient, ApiResult } from './api-client';
import { AuthResponseSchema } from '../schemas/auth.schema';
import type { AuthResponse, LoginPayload, RegisterPayload } from '../models/auth.model';

/** Auth endpoints. Both need the x-api-key header; API users are separate from the web account and must be registered before login. */
export class AuthApi {
  constructor(private readonly client: ApiClient) {}

  register(payload: RegisterPayload): Promise<ApiResult<AuthResponse>> {
    return this.client.post('/register', {
      data: payload,
      schema: AuthResponseSchema,
      expectStatus: 200,
    });
  }

  login(payload: LoginPayload): Promise<ApiResult<AuthResponse>> {
    return this.client.post('/login', {
      data: payload,
      schema: AuthResponseSchema,
      expectStatus: 200,
    });
  }

  /** Raw login without schema/status assertion, for negatives. */
  loginRaw(payload: LoginPayload): Promise<ApiResult<unknown>> {
    return this.client.post('/login', { data: payload });
  }
}
