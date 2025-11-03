import { z } from 'zod';

/**
 * Environment variables validation schema
 */
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),

  // Better-Auth
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),

  // Twilio
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),
  TWILIO_STATUS_CALLBACK_URL: z.string().url().optional(),
  TWILIO_AMD_CALLBACK_URL: z.string().url().optional(),

  // Jambonz
  JAMBONZ_API_URL: z.string().url().optional(),
  JAMBONZ_ACCOUNT_SID: z.string().optional(),
  JAMBONZ_API_KEY: z.string().optional(),
  JAMBONZ_WEBHOOK_URL: z.string().url().optional(),

  // Python Service
  PYTHON_SERVICE_URL: z.string().url().optional(),

  // Hugging Face
  HUGGINGFACE_API_TOKEN: z.string().optional(),
  HUGGINGFACE_SERVICE_URL: z.string().url().optional(),

  // Gemini
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_SERVICE_URL: z.string().url().optional(),

  // App
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url(),

  // Optional
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

/**
 * Validated environment variables
 * @throws {Error} If environment variables are invalid
 */
export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
