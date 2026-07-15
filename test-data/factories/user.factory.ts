import type { RegisterPayload } from '../../models/auth.model';

let counter = 0;

/** Unique API user so register tests are parallel-safe. */
export function buildUser(overrides: Partial<RegisterPayload> = {}): RegisterPayload {
  counter += 1;
  const suffix = `${Date.now()}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    email: overrides.email ?? `qa+${suffix}@example.com`,
    password: overrides.password ?? 'Passw0rd!23',
    name: overrides.name ?? `QA User ${suffix}`,
  };
}
