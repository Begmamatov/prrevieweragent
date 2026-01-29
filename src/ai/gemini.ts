import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config';
import { logger } from '../utils/logger';
import { buildSystemPrompt } from './prompts';
import type { AIProvider } from './provider';

export class GeminiProvider implements AIProvider {
  private client: GoogleGenerativeAI;
  private model: string;

  constructor() {
    if (!config.geminiApiKey) {
      throw new Error('Gemini API key is required');
    }

    this.client = new GoogleGenerativeAI(config.geminiApiKey);
    this.model = config.geminiModel;
  }

  async generateReview(prompt: string): Promise<string> {
    try {
      logger.info({ model: this.model }, 'Generating review with Gemini');

      const model = this.client.getGenerativeModel({
        model: this.model,
        systemInstruction: buildSystemPrompt(),
      });

      const result = await model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4000,
        },
      });

      const response = result.response;
      const content = response.text();

      if (!content) {
        throw new Error('No content in Gemini response');
      }

      logger.info(
        {
          model: this.model,
        },
        'Successfully generated review with Gemini'
      );

      return content;
    } catch (error) {
      logger.error({ error, model: this.model }, 'Failed to generate review with Gemini');
      throw new Error(`Gemini review generation failed: ${error}`);
    }
  }

  getName(): string {
    return 'Google Gemini';
  }
}
