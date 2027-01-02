export type AnswerPart =
  | { type: 'text'; text: string; format?: 'bold' | 'italic' | 'code' }
  | { type: 'citation'; index: number };

export type AnswerBlock =
  | { type: 'paragraph'; parts: AnswerPart[] }
  | { type: 'heading'; level: 1 | 2 | 3; parts: AnswerPart[] }
  | { type: 'ordered'; number: string; parts: AnswerPart[] }
  | { type: 'bullet'; parts: AnswerPart[] };

const INLINE_PATTERN =
  /\[(?:reference|référence)\s+(\d+)\]|\[(\d+)\]|\*\*(.+?)\*\*|__(.+?)__|\*([^*\n]+)\*|_([^_\n]+)_|`([^`\n]+)`/gi;

function parseInline(text: string, referenceCount: number): AnswerPart[] {
  const parts: AnswerPart[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  INLINE_PATTERN.lastIndex = 0;
  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > cursor) {
      parts.push({ type: 'text', text: text.slice(cursor, match.index) });
    }

    const citationNumber = Number(match[1] ?? match[2]);
    if (citationNumber > 0) {
      if (citationNumber <= referenceCount) {
        parts.push({ type: 'citation', index: citationNumber });
      } else {
        parts.push({ type: 'text', text: match[0] });
      }
    } else {
      const bold = match[3] ?? match[4];
      const italic = match[5] ?? match[6];
      const code = match[7];
      parts.push({
        type: 'text',
        text: bold ?? italic ?? code ?? match[0],
        ...(bold ? { format: 'bold' as const } : {}),
        ...(italic ? { format: 'italic' as const } : {}),
        ...(code ? { format: 'code' as const } : {}),
      });
    }

    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) {
    parts.push({ type: 'text', text: text.slice(cursor) });
  }

  return parts;
}

export function formatAnswer(content: string, referenceCount: number): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim();
    if (text) {
      blocks.push({ type: 'paragraph', parts: parseInline(text, referenceCount) });
    }
    paragraph = [];
  };

  for (const rawLine of content.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      blocks.push({
        type: 'heading',
        level: heading[1].length as 1 | 2 | 3,
        parts: parseInline(heading[2], referenceCount),
      });
      continue;
    }

    const ordered = line.match(/^(\d{1,2})[.)]\s+(.+)$/);
    if (ordered) {
      flushParagraph();
      blocks.push({
        type: 'ordered',
        number: ordered[1],
        parts: parseInline(ordered[2], referenceCount),
      });
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      blocks.push({ type: 'bullet', parts: parseInline(bullet[1], referenceCount) });
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  return blocks;
}
