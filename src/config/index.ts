import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
  // Server
  port: z.coerce.number().default(3000),
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),

  // GitLab
  gitlabUrl: z.string().url(),
  gitlabToken: z.string().min(1),
  gitlabWebhookSecret: z.string().min(1),

  // AI Provider
  aiProvider: z.enum(['openai', 'gemini']),

  // OpenAI
  openaiApiKey: z.string().optional(),
  openaiModel: z.string().default('gpt-4-turbo-preview'),

  // Gemini
  geminiApiKey: z.string().optional(),
  geminiModel: z.string().default('gemini-1.5-pro'),

  // Review Configuration
  maxFilesPerReview: z.coerce.number().default(50),
  maxDiffSizeKb: z.coerce.number().default(500),
  reviewTimeoutMs: z.coerce.number().default(120000),

  // Logging
  logLevel: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

function validateConfig() {
  const rawConfig = {
    port: process.env.PORT,
    nodeEnv: process.env.NODE_ENV,
    gitlabUrl: process.env.GITLAB_URL,
    gitlabToken: process.env.GITLAB_TOKEN,
    gitlabWebhookSecret: process.env.GITLAB_WEBHOOK_SECRET,
    aiProvider: process.env.AI_PROVIDER,
    openaiApiKey: process.env.OPENAI_API_KEY,
    openaiModel: process.env.OPENAI_MODEL,
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiModel: process.env.GEMINI_MODEL,
    maxFilesPerReview: process.env.MAX_FILES_PER_REVIEW,
    maxDiffSizeKb: process.env.MAX_DIFF_SIZE_KB,
    reviewTimeoutMs: process.env.REVIEW_TIMEOUT_MS,
    logLevel: process.env.LOG_LEVEL,
  };

  const result = configSchema.safeParse(rawConfig);

  if (!result.success) {
    console.error('Configuration validation failed:');
    console.error(result.error.format());
    throw new Error('Invalid configuration');
  }

  const config = result.data;

  // Validate AI provider-specific keys
  if (config.aiProvider === 'openai' && !config.openaiApiKey) {
    throw new Error('OPENAI_API_KEY is required when AI_PROVIDER is set to "openai"');
  }

  if (config.aiProvider === 'gemini' && !config.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is required when AI_PROVIDER is set to "gemini"');
  }

  return config;
}

export const config = validateConfig();
export type Config = z.infer<typeof configSchema>;
