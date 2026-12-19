import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { authClient } from '../lib/auth-client';
import { api, type PatternSummary } from '../lib/api';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Patterns() {
  const { data: session, isPending } = authClient.useSession();
  const [patterns, setPatterns] = useState<PatternSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<PatternSummary | null>(null);

  useEffect(() => {
    if (!session) return;
    api.listPatterns().then(setPatterns, (e: Error) => setError(e.message));
  }, [session]);

  // Replace one pattern in the list after an action
  const update = (id: string, change: Partial<PatternSummary>) =>
    setPatterns((list) => list?.map((p) => (p.id === id ? { ...p, ...change } : p)) ?? null);

  const shareUrl = (slug: string) => `${window.location.origin}/p/${slug}`;

  async function share(p: PatternSummary) {
    const { slug } = await api.sharePattern(p.id);
    update(p.id, { shareSlug: slug });
    await copy(p.id, slug);
  }

  async function copy(id: string, slug: string) {
    await navigator.clipboard.writeText(shareUrl(slug));
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  async function unshare(p: PatternSummary) {
    await api.unsharePattern(p.id);
    update(p.id, { shareSlug: null });
  }

      async function remove() {
    if (!confirmDelete) return;
    await api.deletePattern(confirmDelete.id);
    setPatterns((list) => list?.filter((x) => x.id !== confirmDelete.id) ?? null);
    setConfirmDelete(null);
  }

  const button = 'rounded-full border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800';

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-medium">My patterns</h1>

      {isPending ? null : !session ? (
        <p className="mt-4 text-stone-500 dark:text-stone-400">Sign in to see the patterns you saved.</p>
      ) : error ? (
        <p className="mt-4 text-red-600 dark:text-red-400">{error}</p>
      ) : patterns === null ? (
        <p className="mt-4 text-stone-500 dark:text-stone-400">Loading…</p>
      ) : patterns.length === 0 ? (
        <p className="mt-4 text-stone-500 dark:text-stone-400">
          No saved patterns yet.{' '}
          <Link to="/upload" className="underline underline-offset-4">
            Upload one
          </Link>
        </p>
      ) : (
        <ul className="mt-6 flex flex-col">
          {patterns.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 border-b border-stone-200 py-4 dark:border-stone-800">
              <div className="min-w-0 flex-1">
                <Link to={`/upload?id=${p.id}`} className="text-lg hover:underline">
                  {p.title}
                </Link>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {p.shareSlug ? 'Shared · ' : 'Private · '}
                  saved {new Date(p.updatedAt).toLocaleDateString()}
                </p>
              </div>

                                        {p.shareSlug ? (
                <>
                  <button onClick={() => copy(p.id, p.shareSlug!)} className={button}>
                    {copied === p.id ? 'Link copied ✓' : 'Copy link'}
                  </button>
                  <button onClick={() => unshare(p)} className={button}>
                    Stop sharing
                  </button>
                </>
              ) : (
                <button onClick={() => share(p)} className={button}>
                  {copied === p.id ? 'Link copied ✓' : 'Share'}
                </button>
              )}
              <button onClick={() => setConfirmDelete(p)} className={`${button} text-red-600 dark:text-red-400`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
            <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete this pattern?"
        message={`"${confirmDelete?.title ?? ''}" will be deleted. If it's shared, its link stops working.`}
        confirmLabel="Delete"
        onConfirm={remove}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}