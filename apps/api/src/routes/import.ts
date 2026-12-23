import { Hono } from 'hono';
import { z } from 'zod';
import { mastra } from '../ai/mastra.js';
import { requireUser, type User } from '../middleware/require-user.js';

const ImportInput = z.object({
    text: z.string().trim().min(1).max(20_000),
});

export const importPattern = new Hono<{ Variables: { user: User } }>();

importPattern.use('*', requireUser);

importPattern.post('/', async (c) => {
    const body = ImportInput.safeParse(await c.req.json());
    if (!body.success) return c.json({ error: 'Paste a pattern to import.' }, 400);

    const run = await mastra.getWorkflow('patternImportWorkflow').createRun();
    const result = await run.start({ inputData: body.data });

    // send traces to Langfuse before the serverless function stops
    await mastra.observability.flush();

    if (result.status !== 'success') {
        return c.json({ error: "Couldn't convert this pattern. Try again." }, 502);
    }
    return c.json(result.result);
});