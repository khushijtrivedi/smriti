import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import PatternPreview from '../components/PatternPreview';
import { useParsedPattern } from '../lib/useParsedPattern';
import { authClient } from '../lib/auth-client';
import { api } from '../lib/api';
import AiConvert from '../components/AiConvert';
import AiBar from '../components/AiBar';
import SamplePatterns from '../components/SamplePatterns';
import { findSample, SAMPLES } from '../lib/samples';
import AiSampleNote from '../components/AiSampleNote';

const DRAFT_KEY = 'smriti-draft';
const PLACEHOLDER = `R1: 6 sc in magic ring (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)`;

function readDraft(): string {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function Upload() {
  // Opened from a sample card (/upload?sample=bunny): start with that sample, otherwise the saved draft
  const [text, setText] = useState(
    () => findSample(new URLSearchParams(window.location.search).get('sample'))?.text ?? readDraft(),
  );
  const { parts, error } = useParsedPattern(text);
  const [searchParams] = useSearchParams();
  const openId = searchParams.get('id');

  const { data: session } = authClient.useSession();
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null); // id of the saved pattern
  const [saveError, setSaveError] = useState<string | null>(null);
  // What was in the box before a sample replaced it, so it can be brought back
  const [undo, setUndo] = useState<{ text: string; name: string } | null>(null);
  // the AI bar's last reply, and the text before it changed the pattern (for undo and the green highlight)
  const [aiNote, setAiNote] = useState<{ question: string; reply: string; before: string | null } | null>(null);

  // Keep the draft in this browser so a refresh doesn't lose it
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, text);
    } catch {
      // storage blocked, the draft just won't persist
    }
  }, [text]);

  // Opened from My patterns: load that saved pattern
  useEffect(() => {
    if (!openId || !session) return;
    api.getPattern(openId).then(
      (p) => {
        setText(p.text);
        setTitle(p.title);
        setSaved(p.id);
      },
      (e: Error) => setSaveError(e.message),
    );
  }, [openId, session]);

  const mistakes = parts.flatMap((p) => p.checks.filter((c) => !c.ok).map((c) => ({ part: p, check: c })));
  const ready = !error && parts.length > 0;

  // rounds the AI just changed: same number of lines, different text → show the old line struck through
  const changed = useMemo(() => {
    if (!aiNote?.before) return undefined;
    const before = aiNote.before.split('\n');
    const now = text.split('\n');
    if (before.length !== now.length) return undefined; // a full conversion, not a fix
    const out: Record<number, string> = {};
    now.forEach((line, i) => {
      if (line.trim() !== before[i].trim()) out[i + 1] = before[i].trim().replace(/^(round|rnd|r)\s*\d+\s*:\s*/i, '');
    });
    return out;
  }, [aiNote, text]);

  const aiBar = text.trim() ? (
    <AiBar
      text={text}
      state={error ? 'unreadable' : mistakes.length ? 'wrong' : 'ok'}
      note={aiNote && { question: aiNote.question, reply: aiNote.reply, canUndo: aiNote.before !== null }}
      onResult={(question, reply, pattern) => {
        if (pattern) {
          setAiNote({ question, reply, before: text });
          setText(pattern);
          setSaved(null);
        } else {
          setAiNote({ question, reply, before: null });
        }
      }}
      onUndo={() => {
        if (aiNote?.before) setText(aiNote.before);
        setAiNote(null);
      }}
      onClose={() => setAiNote(null)}
    />
  ) : null;

  async function handleFile(file: File) {
    setText(await file.text());
    setSaved(null);
    setAiNote(null);
  }

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      const pattern = await api.createPattern({ title: title.trim() || 'Untitled pattern', text });
      setSaved(pattern.id);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="min-w-0">
        <h1 className="text-2xl font-medium">Upload your pattern</h1>
        <p className="mt-2 text-stone-500 dark:text-stone-400">
          Paste a crochet pattern worked in the round, or upload a .txt file. It stays in your browser.
        </p>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          For a pattern with parts, put a heading above each one, like <span className="font-mono">Petal (make 5):</span>
        </p>

        <div className="mt-4">
          <SamplePatterns
            compact
            onPick={(s) => {
              // Only offer undo if it replaced the user's own text, not another sample
              const own = text.trim() && !SAMPLES.some((x) => x.text === text);
              setUndo(own ? { text, name: s.name } : null);
              setText(s.text);
              setTitle(s.name);
              setSaved(null);
              setAiNote(null);
            }}
          />
          {undo && (
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Loaded {undo.name}.{' '}
              <button
                onClick={() => {
                  setText(undo.text);
                  setTitle('');
                  setUndo(null);
                  setSaved(null);
                }}
                className="underline underline-offset-4"
              >
                Undo
              </button>
            </p>
          )}
        </div>

        <AiSampleNote text={text} />
        <textarea
          id="pattern-text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setSaved(null);
            setUndo(null);
            setAiNote(null);
          }}
          placeholder={PLACEHOLDER}
          spellCheck={false}
          className="mt-4 h-72 w-full rounded-xl border border-stone-300 bg-white p-3 font-mono text-sm dark:border-stone-700 dark:bg-stone-900"
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">
            Upload .txt
            <input
              id="pattern-file"
              type="file"
              accept=".txt,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </label>
          {text && (
            <button
              onClick={() => {
                setText('');
                setSaved(null);
                setAiNote(null);
              }}
              className="text-sm text-stone-500 underline underline-offset-4 dark:text-stone-400"
            >
              Clear
            </button>
          )}
        </div>
        <AiConvert
          key={text ? 'has-text' : 'empty'}
          text={text}
          unreadable={!!error}
          onConverted={(t) => {
            setText(t);
            setSaved(null);
          }}
        />

        {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

        {ready &&
          (mistakes.length ? (
            <ul className="mt-4 flex flex-col gap-1 text-sm text-red-600 dark:text-red-400">
              {mistakes.map(({ part: p, check }) => (
                <li key={`${p.name}-${check.number}`}>
                  {p.name ? `${p.name}, round` : 'Round'} {check.number} makes {check.actual} stitches, but the pattern says {check.expected}.
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">All stitch counts match.</p>
          ))}

        {ready && import.meta.env.VITE_AUTH_ENABLED === 'true' && (
          <div className="mt-6 rounded-xl border border-stone-200 p-4 dark:border-stone-800">
            {session ? (
              saved ? (
                <p className="text-sm">
                  Saved.{' '}
                  <Link to="/patterns" className="underline underline-offset-4">
                    See your patterns
                  </Link>
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Name this pattern"
                    maxLength={120}
                    className="min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                  />
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-full bg-stone-800 px-5 py-2 text-sm text-stone-50 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900"
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                </div>
              )
            ) : (
              <p className="text-sm text-stone-500 dark:text-stone-400">Sign in to save this pattern and share it.</p>
            )}
            {saveError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
          </div>
        )}
      </div>

      <div className="min-w-0">
        {ready ? (
          <PatternPreview parts={parts} text={text} bar={aiBar} changed={changed} />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid aspect-square w-full place-items-center rounded-2xl border border-dashed border-stone-300 text-stone-500 dark:border-stone-700 dark:text-stone-400">
              Your 3D preview shows up here.
            </div>
            {aiBar}
          </div>
        )}
      </div>
    </div>
  );
}