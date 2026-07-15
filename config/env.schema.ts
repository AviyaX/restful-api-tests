import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

// Load .env before validating.
loadDotenv();

// Secrets are optional so the public suite runs zero-config; requireApiAuth /
// requireUiAuth enforce them where needed.
const EnvSchema = z.object({
  ENV: z.enum(['local', 'dev', 'staging', 'prod']).default('local'),
  BASE_URL: z.string().url().optional(),
  API_BASE_URL: z.string().url().optional(),

  X_API_KEY: z.string().min(1).optional(),
  API_USER_EMAIL: z.string().email().optional(),
  API_USER_PASSWORD: z.string().min(1).optional(),

  UI_EMAIL: z.string().email().optional(),
  UI_PASSWORD: z.string().min(1).optional(),

  HEADLESS: z.enum(['true', 'false']).optional(),
  WORKERS: z.string().optional(),
  RETRIES: z.string().optional(),
  CI: z.string().optional(),
});

export type RawEnv = z.infer<typeof EnvSchema>;

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `Invalid environment configuration. Fix the following variables (see .env.example):\n${issues}`,
  );
}

export const rawEnv: RawEnv = parsed.data;

/** Credentials required by the authenticated API suites. */
export interface ApiAuthConfig {
  apiKey: string;
  userEmail: string;
  userPassword: string;
}

/** Credentials required by the UI login setup. */
export interface UiAuthConfig {
  email: string;
  password: string;
}

export function requireApiAuth(): ApiAuthConfig {
  const { X_API_KEY, API_USER_EMAIL, API_USER_PASSWORD } = rawEnv;
  if (!X_API_KEY || !API_USER_EMAIL || !API_USER_PASSWORD) {
    throw new Error(
      'Authenticated API tests require X_API_KEY, API_USER_EMAIL and API_USER_PASSWORD. ' +
        'Get your API key from https://restful-api.dev/dashboard and set them in .env.',
    );
  }
  return { apiKey: X_API_KEY, userEmail: API_USER_EMAIL, userPassword: API_USER_PASSWORD };
}

export function requireUiAuth(): UiAuthConfig {
  const { UI_EMAIL, UI_PASSWORD } = rawEnv;
  if (!UI_EMAIL || !UI_PASSWORD) {
    throw new Error(
      'UI/E2E tests require UI_EMAIL and UI_PASSWORD (your restful-api.dev dashboard account). ' +
        'Set them in .env.',
    );
  }
  return { email: UI_EMAIL, password: UI_PASSWORD };
}
