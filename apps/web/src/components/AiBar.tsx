import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { authClient } from '../lib/auth-client';
import { api } from '../lib/api';

export type AiNote = { question: string; reply: string; canUndo: boolean };

type Props = {
    text: string;
    state: 'unreadable' | 'wrong' | 'ok';
    note: AiNote | null; // the AI's last reply, kept by the page
    onResult: (question: string, reply: string, pattern: string | null) => void;
    onUndo: () => void;
    onClose: () => void;
};

// the chips change with the pattern's state, so people know what to ask
const CHIPS = {
    unreadable: ['Convert this'],
    wrong: ['Fix counts'],
    ok: ['Explain this pattern', 'What hook size should I use?'],
};

const chip =
    'rounded-full border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:hover:bg-stone-800';

export default function AiBar({ text, state, note, onResult, onUndo, onClose }: Props) {
    const { data: session } = authClient.useSession();
    const [input, setInput] = useState('');
    const [asking, setAsking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (import.meta.env.VITE_AUTH_ENABLED !== 'true') return null;

    if (!session) {
        return (
            <Link to="/login?next=%2Fupload" className="text-center text-sm underline underline-offset-4">
                Sign in to use AI on this pattern
            </Link>
        );
    }

    async function ask(message: string) {
        if (!message.trim() || asking) return;
        setAsking(true);
        setError(null);
        try {
            const res = await api.ask(message, text);
            onResult(message, res.reply, res.result?.pattern ?? null);
            setInput('');
        } catch (e) {
            setError(e instanceof Error ? e.message : "Couldn't answer right now.");
        } finally {
            setAsking(false);
        }
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        void ask(input);
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
                {CHIPS[state].map((c) => (
                    <button key={c} onClick={() => ask(c)} disabled={asking} className={chip}>
                        {c}
                    </button>
                ))}
            </div>

            <form
                onSubmit={submit}
                className="flex items-center gap-2 rounded-full border border-stone-300 bg-white py-1.5 pl-4 pr-1.5 dark:border-stone-700 dark:bg-stone-900"
            >
                <span aria-hidden="true" className="text-stone-400">✦</span>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={asking ? 'Thinking…' : 'Ask AI to change, fix or explain…'}
                    disabled={asking}
                    maxLength={1000}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                <button
                    type="submit"
                    disabled={asking || !input.trim()}
                    aria-label="Ask"
                    className="grid h-8 w-8 place-items-center rounded-full bg-stone-800 text-stone-50 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900"
                >
                    ↑
                </button>
            </form>

            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {note && !error && (
                <div className="rounded-xl border border-stone-200 bg-white p-3 text-sm dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-stone-500 dark:text-stone-400">You asked: {note.question}</p>
                        <button onClick={onClose} aria-label="Close" className="text-stone-400 hover:text-stone-600">
                            ✕
                        </button>
                    </div>
                    <p className="mt-2">
                        <span className="mr-1 text-xs font-medium text-stone-500 dark:text-stone-400">✦ AI</span>
                        {note.reply}
                    </p>
                    {note.canUndo && (
                        <button onClick={onUndo} className="mt-2 text-stone-500 underline underline-offset-4 dark:text-stone-400">
                            Undo
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}