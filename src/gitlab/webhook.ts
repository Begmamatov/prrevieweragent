import { Request, Response, NextFunction } from 'express';
import { config } from '../config';
import { logger } from '../utils/logger';
import type { WebhookPayload } from './types';

export function verifyWebhookSignature(req: Request, res: Response, next: NextFunction): void {
  const signature = req.headers['x-gitlab-token'] as string;

  if (!signature) {
    logger.warn('Webhook request missing X-GitLab-Token header');
    res.status(401).json({ error: 'Missing webhook signature' });
    return;
  }

  if (signature !== config.gitlabWebhookSecret) {
    logger.warn({ signature }, 'Invalid webhook signature');
    res.status(401).json({ error: 'Invalid webhook signature' });
    return;
  }

  next();
}

export function isRelevantWebhookEvent(payload: WebhookPayload): boolean {
  // Only process merge request events
  if (payload.object_kind !== 'merge_request') {
    logger.debug({ objectKind: payload.object_kind }, 'Ignoring non-MR webhook event');
    return false;
  }

  // Only process opened and updated events
  const action = payload.object_attributes.action;
  if (action !== 'open' && action !== 'update' && action !== 'reopen') {
    logger.debug({ action }, 'Ignoring MR action');
    return false;
  }

  // Skip draft/WIP merge requests
  const title = payload.object_attributes.title.toLowerCase();
  if (title.startsWith('draft:') || title.startsWith('wip:')) {
    logger.debug({ title }, 'Ignoring draft/WIP merge request');
    return false;
  }

  return true;
}

export interface ProcessedWebhookData {
  projectId: number;
  mrIid: number;
  action: string;
  title: string;
  sourceBranch: string;
  targetBranch: string;
}

export function extractWebhookData(payload: WebhookPayload): ProcessedWebhookData {
  return {
    projectId: payload.project.id,
    mrIid: payload.object_attributes.iid,
    action: payload.object_attributes.action,
    title: payload.object_attributes.title,
    sourceBranch: payload.object_attributes.source_branch,
    targetBranch: payload.object_attributes.target_branch,
  };
}
