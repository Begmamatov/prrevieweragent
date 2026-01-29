import { parseDiffString, formatDiffForAI } from '../utils/diff-parser';

describe('Diff Parser', () => {
  const sampleDiff = `diff --git a/src/example.ts b/src/example.ts
index 1234567..abcdefg 100644
--- a/src/example.ts
+++ b/src/example.ts
@@ -1,5 +1,6 @@
 export function hello() {
-  console.log('Hello');
+  console.log('Hello, World!');
+  return 'Hello, World!';
 }
 
 export function goodbye() {`;

  describe('parseDiffString', () => {
    it('should parse a simple diff correctly', () => {
      const result = parseDiffString(sampleDiff);

      expect(result.files).toHaveLength(1);
      expect(result.totalAdditions).toBe(2);
      expect(result.totalDeletions).toBe(1);
    });

    it('should detect file type correctly', () => {
      const result = parseDiffString(sampleDiff);
      const file = result.files[0];

      expect(file.type).toBe('modify');
      expect(file.language).toBe('typescript');
    });

    it('should parse chunks correctly', () => {
      const result = parseDiffString(sampleDiff);
      const file = result.files[0];

      expect(file.chunks).toHaveLength(1);
      expect(file.chunks[0].changes.length).toBeGreaterThan(0);
    });
  });

  describe('formatDiffForAI', () => {
    it('should format diff for AI consumption', () => {
      const parsed = parseDiffString(sampleDiff);
      const formatted = formatDiffForAI(parsed.files[0]);

      expect(formatted).toContain('File:');
      expect(formatted).toContain('Type:');
      expect(formatted).toContain('Language:');
      expect(formatted).toContain('Changes:');
    });
  });

  describe('language detection', () => {
    it('should detect various file types', () => {
      const testCases = [
        { diff: 'diff --git a/test.js b/test.js', expected: 'javascript', filename: 'test.js' },
        { diff: 'diff --git a/test.py b/test.py', expected: 'python', filename: 'test.py' },
        { diff: 'diff --git a/test.go b/test.go', expected: 'go', filename: 'test.go' },
        { diff: 'diff --git a/test.rs b/test.rs', expected: 'rust', filename: 'test.rs' },
      ];

      testCases.forEach(({ diff, expected, filename }) => {
        const fullDiff = `${diff}
index 1234567..abcdefg 100644
--- a/${filename}
+++ b/${filename}
@@ -1 +1 @@
-old
+new`;
        const result = parseDiffString(fullDiff);
        expect(result.files[0].language).toBe(expected);
      });
    });
  });

  describe('file filtering', () => {
    it('should filter out non-code files', () => {
      const mixedDiff = `diff --git a/test.ts b/test.ts
--- a/test.ts
+++ b/test.ts
@@ -1 +1 @@
-old
+new
diff --git a/logo.png b/logo.png
--- a/logo.png
+++ b/logo.png
Binary files a/logo.png and b/logo.png differ
diff --git a/icon.svg b/icon.svg
--- a/icon.svg
+++ b/icon.svg
@@ -1 +1 @@
-<svg>old</svg>
+<svg>new</svg>`;

      const result = parseDiffString(mixedDiff);
      expect(result.files.length).toBe(1);
      expect(result.files[0].newPath).toBe('test.ts');
    });
  });
});
