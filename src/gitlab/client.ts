import { Gitlab } from '@gitbeaker/rest';
import { config } from '../config';
import { logger } from '../utils/logger';
import { globalCache } from '../utils/cache';
import type { MergeRequest, DiffResponse, CreateNoteOptions } from './types';

export class GitLabClient {
  private client: InstanceType<typeof Gitlab>;

  constructor() {
    this.client = new Gitlab({
      host: config.gitlabUrl,
      token: config.gitlabToken,
    });
  }

  async getMergeRequest(projectId: number, mrIid: number): Promise<MergeRequest> {
    const cacheKey = `mr:${projectId}:${mrIid}`;
    const cached = globalCache.get(cacheKey);

    if (cached) {
      logger.debug({ projectId, mrIid }, 'Returning cached merge request');
      return cached as MergeRequest;
    }

    try {
      logger.info({ projectId, mrIid }, 'Fetching merge request from GitLab');
      const mr = (await this.client.MergeRequests.show(projectId, mrIid)) as unknown as MergeRequest;
      globalCache.set(cacheKey, mr, 60000); // Cache for 1 minute
      return mr;
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to fetch merge request');
      throw new Error(`Failed to fetch merge request: ${error}`);
    }
  }

  async getMergeRequestDiff(projectId: number, mrIid: number): Promise<string> {
    const cacheKey = `diff:${projectId}:${mrIid}`;
    const cached = globalCache.get(cacheKey);

    if (cached) {
      logger.debug({ projectId, mrIid }, 'Returning cached diff');
      return cached as string;
    }

    try {
      logger.info({ projectId, mrIid }, 'Fetching merge request diff from GitLab');
      const diffs = (await this.client.MergeRequests.allDiffs(
        projectId,
        mrIid
      )) as unknown as DiffResponse[];

      // Combine all diffs into a single unified diff string
      const unifiedDiff = diffs.map((diff) => diff.diff).join('\n');

      globalCache.set(cacheKey, unifiedDiff, 300000); // Cache for 5 minutes
      return unifiedDiff;
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to fetch merge request diff');
      throw new Error(`Failed to fetch merge request diff: ${error}`);
    }
  }

  async getMergeRequestChanges(projectId: number, mrIid: number): Promise<DiffResponse[]> {
    try {
      logger.info({ projectId, mrIid }, 'Fetching merge request changes');
      const changes = (await this.client.MergeRequests.allDiffs(
        projectId,
        mrIid
      )) as DiffResponse[];
      return changes;
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to fetch merge request changes');
      throw new Error(`Failed to fetch merge request changes: ${error}`);
    }
  }

  async createMergeRequestNote(
    projectId: number,
    mrIid: number,
    options: CreateNoteOptions
  ): Promise<void> {
    try {
      logger.info({ projectId, mrIid, hasPosition: !!options.position }, 'Creating MR note');

      await this.client.MergeRequestNotes.create(projectId, mrIid, options.body);

      logger.info({ projectId, mrIid }, 'Successfully created MR note');
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to create MR note');
      throw new Error(`Failed to create merge request note: ${error}`);
    }
  }

  async createGeneralComment(projectId: number, mrIid: number, comment: string): Promise<void> {
    try {
      logger.info({ projectId, mrIid }, 'Creating general comment');
      await this.client.MergeRequestNotes.create(projectId, mrIid, comment);
      logger.info({ projectId, mrIid }, 'Successfully created general comment');
    } catch (error) {
      logger.error({ error, projectId, mrIid }, 'Failed to create general comment');
      throw new Error(`Failed to create general comment: ${error}`);
    }
  }

  async getFileContent(
    projectId: number,
    filePath: string,
    ref: string
  ): Promise<string | null> {
    try {
      logger.debug({ projectId, filePath, ref }, 'Fetching file content');
      const file = await this.client.RepositoryFiles.show(projectId, filePath, ref);

      if ('content' in file && typeof file.content === 'string') {
        return Buffer.from(file.content, 'base64').toString('utf-8');
      }

      return null;
    } catch (error) {
      logger.warn({ error, projectId, filePath, ref }, 'Failed to fetch file content');
      return null;
    }
  }
}

export const gitlabClient = new GitLabClient();
