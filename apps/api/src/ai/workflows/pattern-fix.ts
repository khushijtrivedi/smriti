import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { findErrors, outputSchema, runWithChecks } from '../lib/pattern.js';

const inputSchema = z.object({
  pattern: z.string().min(1).max(20000),
});

const fixStep = createStep({
  id: 'fix-pattern',
  description: 'Finds the wrong rounds with the parser, asks the AI to fix only those, checks again and retries',
  inputSchema,
  outputSchema,
  execute: async ({ inputData, mastra }) => {
    const errors = findErrors(inputData.pattern);
    // nothing to fix: don't spend an AI call
    if (errors.length === 0) return { pattern: inputData.pattern, notes: [], valid: true, errors, attempts: 0 };

    const prompt = `Pattern:\n${inputData.pattern}\n\nThese rounds are wrong:\n${errors.join('\n')}`;
    return runWithChecks(mastra.getAgent('patternFixAgent'), prompt);
  },
});

export const patternFixWorkflow = createWorkflow({
  id: 'pattern-fix',
  inputSchema,
  outputSchema,
})
  .then(fixStep)
  .commit();