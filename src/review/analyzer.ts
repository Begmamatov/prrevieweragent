import { config } from '../config';
import { logger } from '../utils/logger';
import { parseDiffString, formatDiffForAI } from '../utils/diff-parser';
import { gitlabClient } from '../gitlab/client';
import { OpenAIProvider } from '../ai/openai';
import { GeminiProvider } from '../ai/gemini';
import type { AIProvider } from '../ai/provider';
import { buildReviewPrompt } from '../ai/prompts';

export interface ReviewResult {
  summary: string;
  categories: ReviewCategory[];
  overallAssessment: 'approve' | 'request_changes';
  keyRisks: string[];
  recommendation?: string;
}

export interface ReviewCategory {
  name: string;
  findings: Finding[];
}

export interface Finding {
  severity: 'blocking' | 'suggestion' | 'nice-to-have';
  title: string;
  description: string;
  file?: string;
  line?: number;
  example?: string;
}

export class ReviewAnalyzer {
  private aiProvider: AIProvider;

  constructor() {
    this.aiProvider = this.createAIProvider();
  }

  private createAIProvider(): AIProvider {
    if (config.aiProvider === 'openai') {
      return new OpenAIProvider();
    } else if (config.aiProvider === 'gemini') {
      return new GeminiProvider();
    } else {
      throw new Error(`Unsupported AI provider: ${config.aiProvider}`);
    }
  }

  async analyzeMergeRequest(projectId: number, mrIid: number): Promise<string> {
    try {
      logger.info({ projectId, mrIid }, 'Starting merge request analysis');

      // Fetch MR details
      const mr = await gitlabClient.getMergeRequest(projectId, mrIid);
      logger.info({ title: mr.title, sourceBranch: mr.source_branch }, 'Fetched MR details');

      // Fetch diff
      const diffString = await gitlabClient.getMergeRequestDiff(projectId, mrIid);

      // Parse diff
      const parsedDiff = parseDiffString(diffString);
      logger.info(
        {
          fileCount: parsedDiff.files.length,
          additions: parsedDiff.totalAdditions,
          deletions: parsedDiff.totalDeletions,
        },
        'Parsed diff'
      );

      // Check if diff is too large
      const diffSizeKb = Buffer.byteLength(diffString, 'utf-8') / 1024;
      if (diffSizeKb > config.maxDiffSizeKb) {
        logger.warn(
          { diffSizeKb, maxDiffSizeKb: config.maxDiffSizeKb },
          'Diff size exceeds maximum'
        );
        return this.createLargeDiffMessage(diffSizeKb);
      }

      // Check if too many files
      if (parsedDiff.files.length > config.maxFilesPerReview) {
        logger.warn(
          { fileCount: parsedDiff.files.length, maxFiles: config.maxFilesPerReview },
          'Too many files in MR'
        );
        return this.createTooManyFilesMessage(parsedDiff.files.length);
      }

      // Format diff for AI
      const formattedDiff = parsedDiff.files.map(formatDiffForAI).join('\n\n---\n\n');

      // Build review prompt
      const prompt = buildReviewPrompt(
        mr.title,
        mr.description,
        formattedDiff,
        parsedDiff.files.length,
        parsedDiff.totalAdditions,
        parsedDiff.totalDeletions
      );

      // Generate review
      logger.info({ provider: this.aiProvider.getName() }, 'Generating AI review');
      const review = await this.aiProvider.generateReview(prompt);

      logger.info({ projectId, mrIid }, 'Successfully completed merge request analysis');
      return review;
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to analyze merge request');
      throw new Error(`Failed to analyze merge request: ${error}`);
    }
  }

  private createLargeDiffMessage(sizeKb: number): string {
    return `## ⚠️ Diff Too Large for Review

This merge request contains a diff of **${sizeKb.toFixed(2)} KB**, which exceeds the maximum size of **${config.maxDiffSizeKb} KB** for automated review.

**Recommendations:**
- Break this MR into smaller, focused changes
- Review the changes manually
- Consider reviewing individual commits separately

**Why this matters:**
Large diffs are difficult to review thoroughly and increase the risk of bugs slipping through. Smaller, focused changes are easier to review, test, and revert if needed.`;
  }

  private createTooManyFilesMessage(fileCount: number): string {
    return `## ⚠️ Too Many Files Changed

This merge request modifies **${fileCount} files**, which exceeds the maximum of **${config.maxFilesPerReview} files** for automated review.

**Recommendations:**
- Split this MR into multiple smaller MRs
- Group related changes together
- Consider feature flags for large refactorings

**Why this matters:**
Changes affecting many files are harder to review comprehensively and increase the risk of introducing bugs or breaking changes. Smaller MRs are easier to review, test, and deploy.`;
  }
}

export const reviewAnalyzer = new ReviewAnalyzer();
