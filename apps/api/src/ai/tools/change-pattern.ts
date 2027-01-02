import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { outputSchema } from '../lib/pattern.js';

export const changePatternTool = createTool({
    id: 'changePattern',
    description: "Changes the editor's pattern the way the user asks: a different shape, taller, wider, stripes, a different first round, and so on.",
    inputSchema: z.object({
        request: z.string().min(1).max(1000).describe('What the user wants changed, in their words'),
    }),
    outputSchema,
    execute: async (input, context) => {
        const pattern = context?.requestContext?.get('pattern') as string | undefined;
        if (!pattern?.trim()) throw new Error('The editor is empty');

        const run = await context!.mastra!.getWorkflow('patternChangeWorkflow').createRun();
        const result = await run.start({ inputData: { pattern, request: input.request } });
        if (result.status !== 'success') throw new Error('Pattern change failed');
        return result.result;
    },
});