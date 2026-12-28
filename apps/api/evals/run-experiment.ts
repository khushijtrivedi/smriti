import 'dotenv/config';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { LangfuseClient, type Evaluator } from '@langfuse/client';
import { checkPattern, parse, type Round } from '@smriti/parser';
import { mastra } from '../src/ai/mastra.js';

const DATASET = 'pattern-import';

interface ImportOutput {
    pattern: string;
    notes: string[];
    valid: boolean;
    errors: string[];
    attempts: number;
}
interface Expected {
    pattern: string;
    notes: string[];
}

// stitch counts of every round, per part: [[6, 12, 18], [4, 6]]; null if it can't be read
function countsOf(pattern: string): number[][] | null {
    try {
        return parse(pattern).map((p: { rounds: Round[] }) => checkPattern(p.rounds).map((r) => r.actual));
    } catch {
        return null;
    }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// the same workflow the app uses, called directly (no route, so no daily limit)
async function convert(text: string): Promise<ImportOutput> {
    for (let attempt = 1; attempt <= 4; attempt++) {
        const run = await mastra.getWorkflow('patternImportWorkflow').createRun();
        const result = await run.start({ inputData: { text } });
        if (result.status === 'success') return result.result;
        const err = 'error' in result ? result.error : result.status;
        const message = err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err);
        // free Gemini tier allows 15 requests a minute: wait and retry the same pattern, so a rate limit never counts as an AI failure
        if (/429|503|quota|RESOURCE_EXHAUSTED|UNAVAILABLE|high demand/i.test(message) && attempt < 4) {
            console.log('rate limited, waiting 60s');
            await sleep(60_000);
            continue;
        }
        return { pattern: '', notes: [], valid: false, errors: [message], attempts: 0 };
    }
    return { pattern: '', notes: [], valid: false, errors: ['rate limited 4 times'], attempts: 0 };
}

// 1. did the parser accept it on the first try?
const validFirstTry: Evaluator = async ({ output }) => {
    const o = output as ImportOutput;
    return { name: 'valid_first_try', value: o.valid && o.attempts === 1 ? 1 : 0 };
};

// 2. did it end up valid within 3 tries?
const valid: Evaluator = async ({ output }) => ({ name: 'valid', value: (output as ImportOutput).valid ? 1 : 0 });

// 3. is it actually right: same stitch count on every round as the correct answer?
const countsCorrect: Evaluator = async ({ output, expectedOutput }) => {
    const got = countsOf((output as ImportOutput).pattern);
    const want = countsOf((expectedOutput as Expected).pattern);
    const same = got !== null && JSON.stringify(got) === JSON.stringify(want);
    return {
        name: 'counts_correct',
        value: same ? 1 : 0,
        comment: same ? undefined : `got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`,
    };
};

// 4. did it admit what it left out, or name the colours, instead of inventing?
const notesMention: Evaluator = async ({ output, expectedOutput }) => {
    const want = (expectedOutput as Expected).notes;
    if (!want.length) return [];
    const notes = (output as ImportOutput).notes.join(' ').toLowerCase();
    const missing = want.filter((w) => !notes.includes(w.toLowerCase()));
    return { name: 'notes_mention', value: missing.length ? 0 : 1, comment: missing.length ? `missing: ${missing.join(', ')}` : undefined };
};

// how many tries it needed (1-3), to see how much the retry loop is doing
const attempts: Evaluator = async ({ output }) => ({ name: 'attempts', value: (output as ImportOutput).attempts });

const otel = new NodeSDK({ spanProcessors: [new LangfuseSpanProcessor()] });
otel.start();
const langfuse = new LangfuseClient();

async function main() {
    const dataset = await langfuse.dataset.get(DATASET);
    const result = await dataset.runExperiment({
        name: 'Pattern import',
        runName: process.argv[2] ?? `run ${new Date().toISOString().slice(0, 16)}`,
        description: 'Gemini 3.5 Flash Lite, structured parts output, parser checks with up to 3 retries',
        task: async (item) => convert(String(item.input)),
        evaluators: [validFirstTry, valid, countsCorrect, notesMention, attempts],
        maxConcurrency: 1,
    });
    console.log(await result.format({ includeItemResults: true }));
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mastra.observability.flush();
        await otel.shutdown();
    });