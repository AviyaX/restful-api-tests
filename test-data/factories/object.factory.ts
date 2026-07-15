import type { ObjectPayload } from '../../models/object.model';

let counter = 0;

/** Unique suffix so parallel workers don't clash. */
function uniqueSuffix(): string {
  counter += 1;
  return `${Date.now()}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildObjectPayload(overrides: Partial<ObjectPayload> = {}): ObjectPayload {
  const suffix = uniqueSuffix();
  return {
    name: overrides.name ?? `QA Object ${suffix}`,
    data: overrides.data ?? {
      year: 2024,
      price: 1299.99,
      color: 'Space Gray',
      sku: `SKU-${suffix}`,
    },
  };
}

export function buildUpdatedObjectPayload(base: ObjectPayload): ObjectPayload {
  return {
    name: `${base.name} (updated)`,
    data: { ...(base.data ?? {}), price: 1499.99, updated: true },
  };
}
