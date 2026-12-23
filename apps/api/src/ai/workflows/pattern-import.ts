import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { checkPattern, parse, type Round } from '@smriti/parser';

const MAX_ATTEMPTS = 3;

const inputSchema = z.object({
    text: z.string().min(1).max(20000),
});

// what the AI returns each attempt
const agentOutputSchema = z.object({
    pattern: z.string(),
    notes: z.array(z.string()),
});

// what the workflow returns to the route
const outputSchema = agentOutputSchema.extend({
    valid: z.boolean(),
    errors: z.array(z.string()),
    attempts: z.number(),
});

// Runs the real parser + stitch counter; returns problems in plain words the AI can fix
function findErrors(pattern: string): string[] {
    let parts: { name: string | null; rounds: Round[] }[];
    try {
        parts = parse(pattern);
    } catch (e) {
        const line = (e as { location?: { start: { line: number } } }).location?.start.line;
        const message = e instanceof Error ? e.message : String(e);
        return [`Line ${line ?? '?'} can't be read: ${message}`];
    }

    return parts.flatMap((part) =>
        checkPattern(part.rounds)
            .filter((r) => !r.ok)
            .map(
                (r) =>
                    `${part.name ? `${part.name} ` : ''}R${r.number} (line ${r.line}): written count is (${r.expected}) but the stitches add up to ${r.actual}`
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
            last = agentOutputSchema.parse(res.object);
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