import { Link } from 'react-router';
import { SAMPLES, type Sample } from '../lib/samples';

interface Props {
    /** Upload page: load the sample right there. Without it, each card links to the upload page. */
    onPick?: (sample: Sample) => void;
    /** Small buttons instead of cards, for tight spaces */
    compact?: boolean;
}

const card =
    'rounded-2xl border border-stone-200 p-5 text-left hover:bg-stone-100 dark:border-stone-800 dark:hover:bg-stone-900';
const chip =
    'rounded-full border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800';

function roundCount(text: string) {
    return text.split('\n').filter((line) => /^R\d+:/.test(line)).length;
}

export default function SamplePatterns({ onPick, compact }: Props) {
    if (compact) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-stone-500 dark:text-stone-400">Or try a sample:</span>
                {SAMPLES.map((s) => (
                    <button key={s.slug} onClick={() => onPick?.(s)} className={chip}>
                        {s.name}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLES.map((s) => {
                const body = (
                    <>
                        <p className="text-lg font-medium">{s.name}</p>
                        <p className="mt-1 text-stone-500 dark:text-stone-400">{s.about}</p>
                        <p className="mt-3 text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500">
                            {roundCount(s.text)} rounds
                        </p>
                    </>
                );
                return onPick ? (
                    <button key={s.slug} onClick={() => onPick(s)} className={card}>
                        {body}
                    </button>
                ) : (
                    <Link key={s.slug} to={`/upload?sample=${s.slug}`} className={card}>
                        {body}
                    </Link>
                );
            })}
        </div>
    );
}