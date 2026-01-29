import { formatReviewComment, formatErrorComment, formatInlineComment } from '../review/formatter';

describe('Review Formatter', () => {
  describe('formatReviewComment', () => {
    it('should add header and footer to review', () => {
      const review = 'This is a test review';
      const formatted = formatReviewComment(review);

      expect(formatted).toContain('🤖 AI Code Review');
      expect(formatted).toContain(review);
      expect(formatted).toContain('PR Review Agent');
    });

    it('should preserve review content', () => {
      const review = '## Code Quality\n\nGood job!';
      const formatted = formatReviewComment(review);

      expect(formatted).toContain('## Code Quality');
      expect(formatted).toContain('Good job!');
    });
  });

  describe('formatErrorComment', () => {
    it('should format error messages correctly', () => {
      const error = 'API rate limit exceeded';
      const formatted = formatErrorComment(error);

      expect(formatted).toContain('⚠️ Review Failed');
      expect(formatted).toContain(error);
    });
  });

  describe('formatInlineComment', () => {
    it('should format blocking issues correctly', () => {
      const message = 'This is a critical bug';
      const formatted = formatInlineComment('blocking', message);

      expect(formatted).toContain('❗');
      expect(formatted).toContain('Blocking Issue');
      expect(formatted).toContain(message);
    });

    it('should format suggestions correctly', () => {
      const message = 'Consider using const instead of let';
      const formatted = formatInlineComment('suggestion', message);

      expect(formatted).toContain('⚠️');
      expect(formatted).toContain('Suggestion');
      expect(formatted).toContain(message);
    });

    it('should format nice-to-have comments correctly', () => {
      const message = 'You could add a comment here';
      const formatted = formatInlineComment('nice-to-have', message);

      expect(formatted).toContain('💡');
      expect(formatted).toContain('Nice-to-have');
      expect(formatted).toContain(message);
    });
  });
});
