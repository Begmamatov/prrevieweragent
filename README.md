# PR Review Agent

An AI-powered automated code review agent for self-hosted GitLab instances. Provides senior-level engineering feedback on pull requests using OpenAI GPT-4 or Google Gemini.

## Features

- 🤖 **AI-Powered Reviews**: Leverages GPT-4 or Gemini for comprehensive code analysis
- 🔍 **Multi-Category Analysis**: Covers code quality, architecture, security, performance, testing, and more
- 🎯 **Smart Filtering**: Automatically skips draft PRs and irrelevant events
- 📊 **Size Limits**: Prevents review of overly large diffs that are hard to analyze
- 🔒 **Secure**: Webhook signature verification and non-root Docker container
- 🚀 **Easy Deployment**: Docker-based deployment with docker-compose support
- 📝 **Structured Feedback**: Categorized findings with severity levels (blocking, suggestion, nice-to-have)

## Review Categories

The agent analyzes code across 8 key categories:

1. **Code Quality & Readability** - Naming, structure, complexity
2. **Architecture & Patterns** - Design patterns, anti-patterns, separation of concerns
3. **Best Practices & Standards** - Language-specific conventions, error handling
4. **Performance & Scalability** - Inefficient code, memory leaks, bottlenecks
5. **Security** - Input validation, injection risks, secret exposure
6. **Testing & Reliability** - Test coverage, edge cases, deterministic behavior
7. **Frontend-Specific** - React patterns, state management, accessibility, Core Web Vitals
8. **Backend-Specific** - API contracts, idempotency, transactions, error propagation

## Prerequisites

- Node.js 18+ (for local development)
- Docker and Docker Compose (for deployment)
- Self-hosted GitLab instance
- OpenAI API key or Google Gemini API key

## Quick Start

### 1. Clone the Repository

\`\`\`bash
git clone <your-repo-url>
cd pr-review-agent
\`\`\`

### 2. Configure Environment Variables

\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and configure:

\`\`\`env
# GitLab Configuration
GITLAB_URL=https://gitlab.example.com
GITLAB_TOKEN=your-gitlab-personal-access-token
GITLAB_WEBHOOK_SECRET=your-webhook-secret

# AI Provider (choose 'openai' or 'gemini')
AI_PROVIDER=openai

# OpenAI Configuration (if using OpenAI)
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4-turbo-preview

# Google Gemini Configuration (if using Gemini)
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-1.5-pro
\`\`\`

### 3. Deploy with Docker Compose

\`\`\`bash
docker-compose up -d
\`\`\`

The agent will start on port 3000 (configurable via `PORT` environment variable).

### 4. Configure GitLab Webhook

1. Go to your GitLab project → **Settings** → **Webhooks**
2. Add a new webhook:
   - **URL**: `http://your-server:3000/webhook`
   - **Secret Token**: Same as `GITLAB_WEBHOOK_SECRET` in your `.env`
   - **Trigger**: Check "Merge request events"
   - **SSL verification**: Enable if using HTTPS
3. Click **Add webhook**

## Local Development

### Install Dependencies

\`\`\`bash
npm install
\`\`\`

### Run in Development Mode

\`\`\`bash
npm run dev
\`\`\`

### Run Tests

\`\`\`bash
npm test
\`\`\`

### Lint and Format

\`\`\`bash
npm run lint
npm run format
\`\`\`

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `3000` | No |
| `NODE_ENV` | Environment | `development` | No |
| `GITLAB_URL` | GitLab instance URL | - | Yes |
| `GITLAB_TOKEN` | GitLab personal access token | - | Yes |
| `GITLAB_WEBHOOK_SECRET` | Webhook secret for verification | - | Yes |
| `AI_PROVIDER` | AI provider (`openai` or `gemini`) | - | Yes |
| `OPENAI_API_KEY` | OpenAI API key | - | If using OpenAI |
| `OPENAI_MODEL` | OpenAI model name | `gpt-4-turbo-preview` | No |
| `GEMINI_API_KEY` | Google Gemini API key | - | If using Gemini |
| `GEMINI_MODEL` | Gemini model name | `gemini-1.5-pro` | No |
| `MAX_FILES_PER_REVIEW` | Maximum files to review | `50` | No |
| `MAX_DIFF_SIZE_KB` | Maximum diff size in KB | `500` | No |
| `REVIEW_TIMEOUT_MS` | Review timeout in milliseconds | `120000` | No |
| `LOG_LEVEL` | Logging level | `info` | No |

### GitLab Token Permissions

Your GitLab personal access token needs the following scopes:
- `api` - Full API access
- `read_repository` - Read repository content
- `write_repository` - Post comments on merge requests

## Architecture

\`\`\`
┌─────────────┐
│   GitLab    │
│   Webhook   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│     Express Server (index.ts)       │
│  - Webhook verification             │
│  - Event filtering                  │
│  - Async processing                 │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│   Review Analyzer (analyzer.ts)     │
│  - Fetch MR details & diff          │
│  - Parse and validate diff          │
│  - Generate AI review               │
└──────┬──────────────────────────────┘
       │
       ├──────────────┬─────────────────┐
       ▼              ▼                 ▼
┌──────────┐   ┌──────────┐   ┌──────────────┐
│ GitLab   │   │ OpenAI   │   │ Google       │
│ Client   │   │ Provider │   │ Gemini       │
└──────────┘   └──────────┘   └──────────────┘
\`\`\`

## Troubleshooting

### Webhook not triggering

1. Check GitLab webhook logs: **Settings** → **Webhooks** → **Recent Deliveries**
2. Verify the webhook URL is accessible from GitLab
3. Check webhook secret matches `GITLAB_WEBHOOK_SECRET`

### Reviews not posting

1. Check application logs: `docker-compose logs -f pr-review-agent`
2. Verify GitLab token has correct permissions
3. Check AI provider API key is valid

### AI provider errors

1. Verify API key is correct
2. Check API quota/rate limits
3. Review model name is supported

### Large diffs not reviewed

This is intentional. The agent skips diffs larger than `MAX_DIFF_SIZE_KB` to prevent:
- Excessive API costs
- Timeout issues
- Poor quality reviews on massive changes

**Solution**: Break large PRs into smaller, focused changes.

## Security Considerations

- **Webhook Secret**: Always use a strong, random webhook secret
- **API Keys**: Store API keys securely, never commit to version control
- **Network**: Run behind a reverse proxy with HTTPS in production
- **Token Permissions**: Use minimum required GitLab token permissions
- **Docker**: Container runs as non-root user for security

## Cost Estimation

### OpenAI GPT-4 Turbo
- Input: ~$0.01 per 1K tokens
- Output: ~$0.03 per 1K tokens
- Average review: ~3K input + 1K output = ~$0.06 per review

### Google Gemini 1.5 Pro
- Input: ~$0.00125 per 1K tokens
- Output: ~$0.005 per 1K tokens
- Average review: ~3K input + 1K output = ~$0.009 per review

*Costs are approximate and vary based on diff size and review complexity.*

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or feature requests, please open an issue on GitLab.
# prrevieweragent
