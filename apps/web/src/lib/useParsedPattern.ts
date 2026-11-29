import { useMemo } from 'react';
import { parse, checkPattern, type Part, type RoundCheck } from '@smriti/parser';

export type ParsedPart = Part & { checks: RoundCheck[] };

// The parser's errors carry the line they happened on
function errorLine(e: unknown): number | null {
  if (typeof e !== 'object' || e === null || !('location' in e)) return null;
  const { location } = e as { location?: { start?: { line?: number } } };
  return location?.start?.line ?? null;
}

// Parse pattern text and check every round's stitch count
export function useParsedPattern(text: string): { parts: ParsedPart[]; error: string | null } {
  return useMemo(() => {
    if (!text.trim()) return { parts: [], error: null };
    try {
      const parts: Part[] = parse(text);
      return { parts: parts.map((p) => ({ ...p, checks: checkPattern(p.rounds) })), error: null };
    } catch (e) {
      const line = errorLine(e);
      const message = e instanceof Error ? e.message : 'This pattern could not be read.';
      return { parts: [], error: line ? `Line ${line}: ${message}` : message };
    }
  }, [text]);
}