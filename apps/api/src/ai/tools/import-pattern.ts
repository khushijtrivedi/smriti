import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { outputSchema } from '../lib/pattern.js';

export const importPatternTool = createTool({
    id: 'importPattern',
    description: "Converts the pattern in the editor into Smriti notation when it isn't in Smriti format yet (plain English, UK terms, other languages, chart symbols).",
    inputSchema: z.object({}),
    outputSchema,
    execute: async (_input, context) => {
        const text = context?.requestContext?.get('pattern') as string | undefined;
        if (!text?.trim()) throw new Error('The editor is empty');

        const run = await context!.mastra!.getWorkflow('patternImportWorkflow').createRun();
        const result = await run.start({ inputData: { text } });
        if (result.status !== 'success') throw new Error('Pattern import failed');
        return result.result;
    },
});