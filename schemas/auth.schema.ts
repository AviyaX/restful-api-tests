import { z } from 'zod';

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
});

/** Body returned by POST /register and POST /login on success. */
export const AuthResponseSchema = z.object({
  token: z.string().min(1),
  tokenType: z.string(),
  expiresIn: z.number(),
  user: AuthUserSchema,
});
