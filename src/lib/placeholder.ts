// src/lib/placeholder.ts
// Placeholder convention (plan §4):
//   "[NEEDS INPUT: what is needed, how long]"  → text/content placeholder
//   "[00+]", "[00%]", "[00×]"                   → stat placeholder (never a sample number)

const NEEDS_INPUT = /^\s*\[NEEDS INPUT:\s*([\s\S]+?)\]\s*$/;
const STAT = /^\s*\[0+[^\]]*\]\s*$/;

export const isPlaceholder = (v: unknown): v is string =>
  typeof v === 'string' && (NEEDS_INPUT.test(v) || STAT.test(v));

export const isStatPlaceholder = (v: unknown): boolean => typeof v === 'string' && STAT.test(v);

/** The human hint inside the marker, e.g. "client testimonial, 30–40 words". */
export function placeholderHint(v: string): string {
  const m = v.match(NEEDS_INPUT);
  return m ? m[1].trim() : v.replace(/^\[|\]$/g, '');
}

/**
 * Estimate the real content length from the hint so skeletons are sized
 * realistically ("30–40 words" → 35, "one line" → 9, "one sentence" → 15).
 */
export function estimateWords(hint: string, fallback = 4): number {
  const range = hint.match(/(\d+)\s*[–-]\s*(\d+)\s*words?/i);
  if (range) return Math.round((Number(range[1]) + Number(range[2])) / 2);
  const about = hint.match(/(?:about|~)\s*(\d+)\s*words?/i) || hint.match(/(\d+)\s*words?/i);
  if (about) return Number(about[1]);
  if (/one line/i.test(hint)) return 9;
  if (/one sentence/i.test(hint)) return 15;
  return fallback;
}

/** Split an estimated word count into skeleton line widths (percent). */
export function skeletonLines(words: number, wordsPerLine = 11): number[] {
  if (words <= wordsPerLine * 0.7) {
    return [Math.max(18, Math.min(100, Math.round((words / wordsPerLine) * 100)))];
  }
  const full = Math.floor(words / wordsPerLine);
  const rest = words - full * wordsPerLine;
  const lines: number[] = Array.from({ length: full }, (_, i) => (i % 2 ? 96 : 100));
  if (rest > 0) lines.push(Math.max(24, Math.round((rest / wordsPerLine) * 100)));
  return lines;
}
