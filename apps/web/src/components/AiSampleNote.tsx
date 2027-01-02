import { SAMPLES } from '../lib/samples';

export default function AiSampleNote({ text }: { text: string }) {
    const sample = SAMPLES.find((s) => s.original && s.text === text);
    if (!sample) return null;

    return (
        <div className="mt-4 rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
            <p className="text-sm font-medium">Written like this:</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-stone-500 dark:text-stone-400">{sample.original}</p>
            <p className="mt-3 text-sm font-medium">AI import turned it into the pattern below.</p>
        </div>
    );
}