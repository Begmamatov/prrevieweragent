import parseDiff, { File, Chunk, Change } from 'parse-diff';

export interface ParsedDiff {
  files: ParsedFile[];
  totalAdditions: number;
  totalDeletions: number;
}

export interface ParsedFile {
  oldPath: string | null;
  newPath: string | null;
  type: 'add' | 'delete' | 'modify' | 'rename';
  chunks: ParsedChunk[];
  additions: number;
  deletions: number;
  language: string;
}

export interface ParsedChunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  changes: ParsedChange[];
}

export interface ParsedChange {
  type: 'add' | 'del' | 'normal';
  lineNumber: number;
  content: string;
}

export function parseDiffString(diffString: string): ParsedDiff {
  const files = parseDiff(diffString);

  let totalAdditions = 0;
  let totalDeletions = 0;

  const parsedFiles: ParsedFile[] = files
    .map((file) => parseFile(file))
    .filter((file) => isCodeFile(file.newPath || file.oldPath || ''));

  parsedFiles.forEach((file) => {
    totalAdditions += file.additions;
    totalDeletions += file.deletions;
  });

  return {
    files: parsedFiles,
    totalAdditions,
    totalDeletions,
  };
}

function isCodeFile(filePath: string): boolean {
  const extension = filePath.split('.').pop()?.toLowerCase() || '';
  const ignoredExtensions = new Set([
    // Images
    'png',
    'jpg',
    'jpeg',
    'gif',
    'webp',
    'ico',
    'bpm',
    'tiff',
    // Graphics
    'svg',
    'ai',
    'psd',
    'eps',
    // Fonts
    'ttf',
    'otf',
    'woff',
    'woff2',
    'eot',
    // Binaries
    'exe',
    'dll',
    'so',
    'dylib',
    'bin',
    // Archives
    'zip',
    'tar',
    'gz',
    'rar',
    '7z',
    // Docs (optional, depending on if you want to review these)
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
  ]);

  return !ignoredExtensions.has(extension);
}

function parseFile(file: File): ParsedFile {
  const type = determineFileType(file);
  const chunks = file.chunks.map(parseChunk);

  const additions = file.additions || 0;
  const deletions = file.deletions || 0;

  return {
    oldPath: file.from || null,
    newPath: file.to || null,
    type,
    chunks,
    additions,
    deletions,
    language: detectLanguage(file.to || file.from || ''),
  };
}

function parseChunk(chunk: Chunk): ParsedChunk {
  const changes: ParsedChange[] = [];
  let newLineNumber = chunk.newStart;
  let oldLineNumber = chunk.oldStart;

  chunk.changes.forEach((change: Change) => {
    if (change.type === 'add') {
      changes.push({
        type: 'add',
        lineNumber: newLineNumber,
        content: change.content,
      });
      newLineNumber++;
    } else if (change.type === 'del') {
      changes.push({
        type: 'del',
        lineNumber: oldLineNumber,
        content: change.content,
      });
      oldLineNumber++;
    } else {
      changes.push({
        type: 'normal',
        lineNumber: newLineNumber,
        content: change.content,
      });
      newLineNumber++;
      oldLineNumber++;
    }
  });

  return {
    oldStart: chunk.oldStart,
    oldLines: chunk.oldLines,
    newStart: chunk.newStart,
    newLines: chunk.newLines,
    changes,
  };
}

function determineFileType(file: File): 'add' | 'delete' | 'modify' | 'rename' {
  if (file.new) return 'add';
  if (file.deleted) return 'delete';
  if (file.from !== file.to) return 'rename';
  return 'modify';
}

function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';

  const languageMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    java: 'java',
    go: 'go',
    rs: 'rust',
    cpp: 'cpp',
    c: 'c',
    cs: 'csharp',
    rb: 'ruby',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    scala: 'scala',
    sql: 'sql',
    sh: 'shell',
    yaml: 'yaml',
    yml: 'yaml',
    json: 'json',
    md: 'markdown',
    html: 'html',
    css: 'css',
    scss: 'scss',
    sass: 'sass',
  };

  return languageMap[ext] || 'unknown';
}

export function formatDiffForAI(parsedFile: ParsedFile): string {
  const lines: string[] = [];

  lines.push(`File: ${parsedFile.newPath || parsedFile.oldPath}`);
  lines.push(`Type: ${parsedFile.type}`);
  lines.push(`Language: ${parsedFile.language}`);
  lines.push(`Changes: +${parsedFile.additions} -${parsedFile.deletions}`);
  lines.push('');

  parsedFile.chunks.forEach((chunk, chunkIndex) => {
    lines.push(`--- Chunk ${chunkIndex + 1} ---`);
    chunk.changes.forEach((change) => {
      const prefix = change.type === 'add' ? '+' : change.type === 'del' ? '-' : ' ';
      lines.push(`${prefix} ${change.content}`);
    });
    lines.push('');
  });

  return lines.join('\n');
}
