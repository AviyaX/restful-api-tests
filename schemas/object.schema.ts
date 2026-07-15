import { z } from 'zod';

/** Flexible data bag: any JSON object. */
export const ObjectDataSchema = z.record(z.string(), z.unknown());

/** A single object as returned by the /objects and /collections endpoints. */
export const RestObjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  data: z.union([ObjectDataSchema, z.null()]).optional(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});

export const RestObjectListSchema = z.array(RestObjectSchema);

/** Body returned by a successful DELETE. */
export const DeleteMessageSchema = z.object({
  message: z.string(),
});

/** Standard error body, e.g. `{ "error": "Object with id=.. was not found." }`. */
export const ApiErrorSchema = z.object({
  error: z.string(),
});
