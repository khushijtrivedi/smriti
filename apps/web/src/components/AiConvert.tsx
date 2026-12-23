import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { authClient } from '../lib/auth-client';
import { api } from '../lib/api';

type Props = {
    text: string;
    unreadable: boolean; // true when Smriti can't parse the text
    onConverted: (text: string) => void;
};

export default function AiConvert({ text, unreadable, onConverted }: Props) {
    const { data: session } = authClient.useSession();
    const [converting, setConverting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<{ notes: string[]; valid: boolean } | null>(null);
    const [before, setBefore] = useState<string | null>(null); // original text, for undo

    // text cleared: forget the last conversion
    useEffect(() => {
        if (!text) {
            setResult(null);
            setBefore(null);
            setError(null);
        }
    }, [text]);

    if (import.meta.env.VITE_AUTH_ENABLED !== 'true') return null;

    async function convert() {
        setConverting(true);
        setError(null);
        setResult(null);
        try {
            const res = await api.importPattern(text);
            setBefore(text);
            onConverted(res.pattern);
            setResult({ notes: res.notes, valid: res.valid });
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't convert this pattern.");
        } finally {
            setConverting(false);
        }
    }

    return (
        <div className="mt-4">
            {text && unreadable && !result &&
                (session ? (
                    <button
                        onClick={convert}
                        disabled={converting}
                        className="rounded-full bg-stone-800 px-4 py-2 text-sm text-stone-50 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900"
                    >
                        {converting ? 'Converting…' : 'Convert with AI'}
                    </button>
                ) : (
                    <Link to="/login?next=%2Fupload" className="text-sm underline underline-offset-4">
                        Sign in to convert this with AI
                    </Link>
                ))}

            {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}

            {result && (
                <div className="rounded-xl border border-stone-200 p-3 text-sm dark:border-stone-800">
                    <p>
                        {result.valid
                            ? 'Converted with AI. Check it before saving.'
                            : 'Converted with AI, but some rounds still need fixing. See below.'}
                    </p>
                    {result.notes.length > 0 && (
                        <ul className="mt-2 list-disc pl-5 text-stone-500 dark:text-stone-400">
                            {result.notes.map((n) => (
                                <li key={n}>{n}</li>
                            ))}
                        </ul>
                    )}
                    {before !== null && (
                        <button
                            onClick={() => {
                                onConverted(before);
                                setBefore(null);
                                setResult(null);
                            }}
                            className="mt-2 text-stone-500 underline underline-offset-4 dark:text-stone-400"
                        >
                            Undo
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}