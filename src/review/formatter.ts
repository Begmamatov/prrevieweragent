export function formatReviewComment(review: string): string {
  // Add header with branding
  const header = `# 🤖 AI Code Review\n\n`;

  // Add footer with metadata
  const footer = `\n\n---\n\n*This review was generated automatically by the PR Review Agent. Please use your judgment when addressing the feedback.*`;

  return header + review + footer;
}

export function formatErrorComment(error: string): string {
  return `## ⚠️ Review Failed

An error occurred while analyzing this merge request:

\`\`\`
${error}
\`\`\`

Please check the logs for more details or contact the administrator.`;
}

export function formatInlineComment(
  severity: 'blocking' | 'suggestion' | 'nice-to-have',
  message: string
): string {
  const icons = {
    blocking: '❗',
    suggestion: '⚠️',
    'nice-to-have': '💡',
  };

  const labels = {
    blocking: 'Blocking Issue',
    suggestion: 'Suggestion',
    'nice-to-have': 'Nice-to-have',
  };

  return `${icons[severity]} **${labels[severity]}**\n\n${message}`;
}
