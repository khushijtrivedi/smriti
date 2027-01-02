import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { outputSchema, runWithChecks } from '../lib/pattern.js';

const inputSchema = z.object({
  pattern: z.string().min(1).max(20000),
  request: z.string().min(1).max(1000),
});

const changeStep = createStep({
  id: 'change-pattern',
  description: 'Changes the pattern as the user asked, checks it with the parser, retries with the errors',
  inputSchema,
  outputSchema,
  execute: async ({ inputData, mastra }) => {
    const prompt = `Pattern:\n${inputData.pattern}\n\nChange requested: ${inputData.request}`;
    return runWithChecks(mastra.getAgent('patternChangeAgent'), prompt);
  },
});

export const patternChangeWorkflow = createWorkflow({
  id: 'pattern-change',
  inputSchema,
  outputSchema,
})
  .then(changeStep)
  .commit();