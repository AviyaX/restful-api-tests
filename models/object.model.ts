import { z } from 'zod';
import { ObjectDataSchema, RestObjectSchema } from '../schemas/object.schema';

export type ObjectData = z.infer<typeof ObjectDataSchema>;
export type RestObject = z.infer<typeof RestObjectSchema>;

/** Request payload for creating/updating an object. */
export interface ObjectPayload {
  name: string;
  data?: Record<string, unknown>;
}
