import { expect } from '@playwright/test';
import type { ObjectPayload, RestObject } from '../models/object.model';

/** Assert the returned object matches the payload it was created with. */
export function expectObjectToMatchPayload(actual: RestObject, expected: ObjectPayload): void {
  expect(actual.id, 'created object should have an id').toBeTruthy();
  expect(actual.name).toBe(expected.name);
  if (expected.data !== undefined) {
    expect(actual.data).toMatchObject(expected.data);
  }
}

/** Assert a value is a non-empty array. */
export function expectNonEmptyArray<T>(value: T[], label = 'array'): void {
  expect(Array.isArray(value), `${label} should be an array`).toBe(true);
  expect(value.length, `${label} should not be empty`).toBeGreaterThan(0);
}
