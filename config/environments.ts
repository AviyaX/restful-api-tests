import { rawEnv } from './env.schema';

export type EnvName = 'local' | 'dev' | 'staging' | 'prod';

interface EnvUrls {
  baseURL: string;
  apiBaseURL: string;
}

// Same hosts today; override per env via BASE_URL / API_BASE_URL.
const ENVIRONMENTS: Record<EnvName, EnvUrls> = {
  local: { baseURL: 'https://restful-api.dev', apiBaseURL: 'https://api.restful-api.dev' },
  dev: { baseURL: 'https://restful-api.dev', apiBaseURL: 'https://api.restful-api.dev' },
  staging: { baseURL: 'https://restful-api.dev', apiBaseURL: 'https://api.restful-api.dev' },
  prod: { baseURL: 'https://restful-api.dev', apiBaseURL: 'https://api.restful-api.dev' },
};

function toBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value === 'true';
}

function toNumber(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

const name = rawEnv.ENV;
const urls = ENVIRONMENTS[name];
const isCI = Boolean(rawEnv.CI);

// Resolved config; env-var overrides beat per-env defaults.
export const env = {
  name,
  isCI,
  baseURL: rawEnv.BASE_URL ?? urls.baseURL,
  apiBaseURL: rawEnv.API_BASE_URL ?? urls.apiBaseURL,
  headless: toBool(rawEnv.HEADLESS, true),
  workers: toNumber(rawEnv.WORKERS),
  retries: toNumber(rawEnv.RETRIES),
  storageStatePath: 'auth/user.json',
} as const;

export type ResolvedEnv = typeof env;
