import { useState, type ReactNode } from 'react';
import type { Part } from '@smriti/parser';
import type { ParsedPart } from '../lib/useParsedPattern';
import PatternViewer from './PatternViewer';
import AssembledView from './AssembledView';

const partLabel = (p: Part) => `${p.name ?? 'Pattern'}${p.make > 1 ? ` ×${p.make}` : ''}`;

const tab = (selected: boolean) =>
  `rounded-full px-4 py-1.5 text-sm ${selected ? 'bg-stone-800 text-stone-50 dark:bg-stone-100 dark:text-stone-900' : 'border border-stone-300 dark:border-stone-700'}`;

type Props = { parts: ParsedPart[]; text: string; bar?: ReactNode; changed?: Record<number, string> };

export default function PatternPreview({ parts, text, bar, changed }: Props) {
  const [view, setView] = useState<number | 'assembled' | null>(null);
  const textLines = text.split('\n');

  // Default view: assembled when there are several parts, otherwise the only part
  const active =
    view === 'assembled' && parts.length > 1
      ? 'assembled'
      : typeof view === 'number' && view < parts.length
        ? view
        : parts.length > 1
          ? 'assembled'
          : 0;
  const part = typeof active === 'number' ? parts[active] : undefined;

  return (
    <div className="flex flex-col gap-4">
      {parts.length > 1 && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setView('assembled')} className={tab(active === 'assembled')}>
            Assembled
          </button>
          {parts.map((p, i) => (
            <button key={i} onClick={() => setView(i)} className={tab(active === i)}>
              {partLabel(p)}
            </button>
          ))}
        </div>
      )}

      {active === 'assembled' ? (
        <>
          <AssembledView parts={parts} />
          {bar}
        </>
      ) : (
        part && (
          <PatternViewer
            key={active}
            rounds={part.rounds}
            checks={part.checks}
            lines={part.rounds.map((r) => textLines[r.line - 1]?.trim() ?? '')}
            bar={bar}
            changed={changed}
          />
        )
      )}
    </div>
  );
}