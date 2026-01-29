import OpenAI from 'openai';
import { config } from '../config';
import { logger } from '../utils/logger';
import { buildSystemPrompt } from './prompts';
import type { AIProvider } from './provider';

export class OpenAIProvider implements AIProvider {
  private client: OpenAI;
  private model: string;

  constructor() {
    if (!config.openaiApiKey) {
      throw new Error('OpenAI API key is required');
    }

    this.client = new OpenAI({
      apiKey: config.openaiApiKey,
    });

    this.model = config.openaiModel;
  }

  async generateReview(prompt: string): Promise<string> {
    try {
      logger.info({ model: this.model }, 'Generating review with OpenAI');

      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: buildSystemPrompt(),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3, // Lower temperature for more consistent, focused reviews
        max_tokens: 4000,
      });

      const content = completion.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No content in OpenAI response');
      }

      logger.info(
        {
          tokensUsed: completion.usage?.total_tokens,
          model: this.model,
        },
        'Successfully generated review with OpenAI'
      );

      return content;
    } catch (error) {
      logger.error({ error, model: this.model }, 'Failed to generate review with OpenAI');
      throw new Error(`OpenAI review generation failed: ${error}`);
    }
  }

  getName(): string {
    return 'OpenAI';
  }
}
