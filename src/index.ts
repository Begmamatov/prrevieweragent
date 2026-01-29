import express, { Request, Response } from 'express';
import { config } from './config';
import { logger } from './utils/logger';
import { verifyWebhookSignature, isRelevantWebhookEvent, extractWebhookData } from './gitlab/webhook';
import { gitlabClient } from './gitlab/client';
import { reviewAnalyzer } from './review/analyzer';
import { formatReviewComment, formatErrorComment } from './review/formatter';
import type { WebhookPayload } from './gitlab/types';

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Webhook endpoint
app.post('/webhook', verifyWebhookSignature, async (req: Request, res: Response) => {
  try {
    const payload = req.body as WebhookPayload;

    // Respond quickly to GitLab
    res.status(200).json({ received: true });

    // Check if this is a relevant event
    if (!isRelevantWebhookEvent(payload)) {
      logger.info('Skipping irrelevant webhook event');
      return;
    }

    // Extract data
    const data = extractWebhookData(payload);
    logger.info(
      {
        projectId: data.projectId,
        mrIid: data.mrIid,
        action: data.action,
        title: data.title,
      },
      'Processing merge request webhook'
    );

    // Process review asynchronously
    processReview(data.projectId, data.mrIid).catch((error) => {
      logger.error(
        { error, projectId: data.projectId, mrIid: data.mrIid },
        'Failed to process review'
      );
    });
  } catch (error) {
    logger.error({ error }, 'Error handling webhook');
    // Don't send error response since we already responded
  }
});

async function processReview(projectId: number, mrIid: number): Promise<void> {
  try {
    logger.info({ projectId, mrIid }, 'Starting review process');

    // Generate review
    const review = await reviewAnalyzer.analyzeMergeRequest(projectId, mrIid);

    // Format and post comment
    const formattedReview = formatReviewComment(review);
    await gitlabClient.createGeneralComment(projectId, mrIid, formattedReview);

    logger.info({ projectId, mrIid }, 'Successfully posted review comment');
  } catch (error) {
    logger.error({ error, projectId, mrIid }, 'Failed to process review');

    // Try to post error comment
    try {
      const errorComment = formatErrorComment(String(error));
      await gitlabClient.createGeneralComment(projectId, mrIid, errorComment);
    } catch (commentError) {
      logger.error({ error: commentError }, 'Failed to post error comment');
    }
  }
}

// Start server
function startServer() {
  const server = app.listen(config.port, () => {
    logger.info(
      {
        port: config.port,
        nodeEnv: config.nodeEnv,
        aiProvider: config.aiProvider,
      },
      'PR Review Agent started'
    );
  });

  // Graceful shutdown
  const shutdown = () => {
    logger.info('Shutting down gracefully...');
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
}

// Only start server if this file is run directly
if (require.main === module) {
  startServer();
}

export { app, startServer };
