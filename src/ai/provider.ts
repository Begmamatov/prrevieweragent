export interface AIProvider {
  generateReview(prompt: string): Promise<string>;
  getName(): string;
}

export interface AIResponse {
  content: string;
  tokensUsed?: number;
  model: string;
}
