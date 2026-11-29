import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import PatternPreview from '../components/PatternPreview';
import { useParsedPattern } from '../lib/useParsedPattern';
import { api, type SharedPattern } from '../lib/api';

// Public page for a shared pattern: /p/:slug, no sign-in needed
export default function Shared() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const [pattern, setPattern] = useState<SharedPattern | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { parts, error: parseError } = useParsedPattern(pattern?.text ?? '');

  useEffect(() => {
    api.getShared(slug).then(setPattern, (e: Error) => setError(e.message));
  }, [slug]);

  // Put the pattern in the viewer's draft so the visitor can edit their own copy
  function makeCopy() {
    if (!pattern) return;
    try {
      localStorage.setItem('smriti-draft', pattern.text);
    } catch {
      // storage blocked; the viewer just opens empty
    }
    navigate('/upload');
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-medium">Pattern not found</h1>
        <p className="mt-3 text-stone-500 dark:text-stone-400">{error}</p>
        <Link to="/upload" className="mt-6 inline-block underline underline-offset-4">
          Try your own pattern
        </Link>
      </div>
    );
  }

  if (!pattern) return <p className="text-center text-stone-500 dark:text-stone-400">Loading…</p>;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_1.2fr]">
      <div className="min-w-0">
        <p className="text-sm uppercase tracking-[0.25em] text-rose-700 dark:text-rose-300">Shared pattern</p>
        <h1 className="mt-2 text-3xl font-medium">{pattern.title}</h1>
        <p className="mt-1 text-stone-500 dark:text-stone-400">by {pattern.author}</p>

        <pre className="mt-6 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-stone-200 bg-white p-4 font-mono text-sm dark:border-stone-800 dark:bg-stone-900">
          {pattern.text}
        </pre>

        <button
          onClick={makeCopy}
          className="mt-4 rounded-full bg-stone-800 px-5 py-2 text-sm text-stone-50 dark:bg-stone-100 dark:text-stone-900"
        >
          Make a copy and edit it
        </button>
      </div>

      <div className="min-w-0">
        {parseError ? <p className="text-sm text-red-600 dark:text-red-400">{parseError}</p> : <PatternPreview parts={parts} text={pattern.text} />}
      </div>
    </div>
  );
}