import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { checkPattern, parse, type Round } from '@smriti/parser';

const MAX_ATTEMPTS = 3;

const inputSchema = z.object({
    text: z.string().min(1).max(20000),
});

// what the AI returns each attempt: pieces and rounds as fields, our code writes the text
const roundSchema = z.object({
    number: z.number().int().min(0),
    items: z.string().min(1),
    count: z.number().int().min(0),
});
const partSchema = z.object({
    name: z.string().nullable(),
    make: z.number().int().min(1),
    rounds: z.array(roundSchema).min(1),
});
const agentOutputSchema = z.object({
    parts: z.array(partSchema).min(1),
    notes: z.array(z.string()),
});

// what the workflow returns to the route (same as before, so the app doesn't change)
const outputSchema = z.object({
    pattern: z.string(),
    notes: z.array(z.string()),
    valid: z.boolean(),
    errors: z.array(z.string()),
    attempts: z.number(),
});

// turns the AI's parts into Smriti notation, so headings and line breaks are always right
function toText(parts: z.infer<typeof partSchema>[]): string {
    return parts
        .map((p) => {
            const lines = p.rounds.map((r) => {
                const items = r.items.replace(/^R\d+:\s*/i, '').replace(/\s*\(\d+\)\s*$/, '');
                return `R${r.number}: ${items} (${r.count})`;
            });
            const name = p.name?.replace(/[():]/g, '').trim();
            if (!name) return lines.join('\n');
            const heading = p.make > 1 ? `${name} (make ${p.make}):` : `${name}:`;
            return [heading, ...lines].join('\n');
        })
        .join('\n\n');
}

// Runs the real parser + stitch counter; returns problems in plain words the AI can fix
function findErrors(pattern: string): string[] {
    let parts: { name: string | null; rounds: Round[] }[];
    try {
        parts = parse(pattern);
    } catch (e) {
        const line = (e as { location?: { start: { line: number } } }).location?.start.line;
        const text = line ? pattern.split('\n')[line - 1] : undefined;
        const message = e instanceof Error ? e.message : String(e);
        return [
            `Round "${text ?? '?'}" can't be read: ${message}. Rewrite it using only the allowed stitches and places.`,
        ];
    }

    return parts.flatMap((part) =>
        checkPattern(part.rounds)
            .filter((r) => !r.ok)
            .map(
                (r) =>
                    `${part.name ? `${part.name} ` : ''}R${r.number}: count is ${r.expected} but the stitches add up to ${r.actual}`
            )
    );
}

const convertStep = createStep({
    id: 'convert-pattern',
    description: 'Converts the pattern with the AI, checks it with the parser, retries with the errors',
    inputSchema,
    outputSchema,
    execute: async ({ inputData, mastra }) => {
        const agent = mastra.getAgent('patternImportAgent');
        let last = { pattern: '', notes: [] as string[] };
        let errors: string[] = [];

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            const prompt =
                attempt === 1
                    ? inputData.text
                    : `${inputData.text}\n\nYour previous conversion:\n${last.pattern}\n\nIt has these problems. Fix them and return the full pattern again:\n${errors.join('\n')}`;

            const res = await agent.generate(prompt, {
                structuredOutput: { schema: agentOutputSchema },
            });
            const out = agentOutputSchema.parse(res.object);
            last = { pattern: toText(out.parts), notes: out.notes };
            errors = findErrors(last.pattern);

            if (errors.length === 0) {
                return { ...last, valid: true, errors, attempts: attempt };
            }
        }

        // still wrong after 3 tries: return it anyway so the user can fix it in review
        return { ...last, valid: false, errors, attempts: MAX_ATTEMPTS };
    },
});

export const patternImportWorkflow = createWorkflow({
    id: 'pattern-import',
    inputSchema,
    outputSchema,
})
    .then(convertStep)
    .commit();