import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { outputSchema, runWithChecks } from '../lib/pattern.js';

const inputSchema = z.object({
    text: z.string().min(1).max(20000),
});

const convertStep = createStep({
    id: 'convert-pattern',
    description: 'Converts the pattern with the AI, checks it with the parser, retries with the errors',
    inputSchema,
    outputSchema,
    execute: async ({ inputData, mastra }) => runWithChecks(mastra.getAgent('patternImportAgent'), inputData.text),
});

export const patternImportWorkflow = createWorkflow({
    id: 'pattern-import',
    inputSchema,
    outputSchema,
})
    .then(convertStep)
    .commit();