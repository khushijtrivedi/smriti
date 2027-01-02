import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { outputSchema } from '../lib/pattern.js';

export const fixPatternTool = createTool({
    id: 'fixPattern',
    description: "Fixes the rounds in the editor's pattern whose stitch counts don't add up. Changes only the wrong rounds.",
    inputSchema: z.object({}),
    outputSchema,
    execute: async (_input, context) => {
        const pattern = context?.requestContext?.get('pattern') as string | undefined;
        if (!pattern?.trim()) throw new Error('The editor is empty');

        const run = await context!.mastra!.getWorkflow('patternFixWorkflow').createRun();
        const result = await run.start({ inputData: { pattern } });
        if (result.status !== 'success') throw new Error('Pattern fix failed');
        return result.result;
    },
});