import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { LangfuseClient } from '@langfuse/client';

export const DATASET = 'pattern-import';

interface EvalCase {
    id: string;
    category: string;
    input: string;
    expected: string;
    expectedNotes: string[];
}

const cases: EvalCase[] = JSON.parse(readFileSync(new URL('./patterns.json', import.meta.url), 'utf8'));
const langfuse = new LangfuseClient();

async function main() {
    try {
        await langfuse.api.datasets.create({ name: DATASET, description: 'Messy crochet patterns and their correct Smriti notation' });
    } catch {
        // already exists: just update the items
    }
    for (const c of cases) {
        // same id every time, so running this again updates a case instead of adding a duplicate
        await langfuse.api.datasetItems.create({
            datasetName: DATASET,
            id: c.id,
            input: c.input,
            expectedOutput: { pattern: c.expected, notes: c.expectedNotes },
            metadata: { category: c.category },
        });
        console.log('added', c.id);
    }
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});