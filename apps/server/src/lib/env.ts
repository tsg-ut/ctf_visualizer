import 'dotenv/config';

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export const Env = {
  CTFD_HOST: getEnv('CTFD_HOST', 'http://localhost:8000'),
  CTFD_API_TOKEN: process.env.CTFD_API_TOKEN ?? '',
  CTFD_SESSION_COOKIE: process.env.CTFD_SESSION_COOKIE ?? '48195c13-ba99-4c19-ae52-7fa2c4430378._TsOuthBI6-U1lgrD7ysT1AlBKg',
  DATABASE_URL: getEnv('DATABASE_URL', 'file:./dev.db'),
  PORT: parseInt(getEnv('PORT', '4000'), 10),
  CONTEST_START: new Date(getEnv('CONTEST_START', '2026-01-01T00:00:00Z')),
  CONTEST_END: new Date(getEnv('CONTEST_END', '2026-01-02T00:00:00Z')),
} as const;
