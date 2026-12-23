import { Hono } from 'hono';
import { z } from 'zod';
import { mastra } from '../ai/mastra.js';
import { requireUser, type User } from '../middleware/require-user.js';
import { countImportsLastDay, DAILY_IMPORT_LIMIT, recordImport } from '../services/ai-imports.js';

const ImportInput = z.object({
    text: z.string().trim().min(1).max(20_000),
});

export const importPattern = new Hono<{ Variables: { user: User } }>();

importPattern.use('*', requireUser);

importPattern.post('/', async (c) => {
    const body = ImportInput.safeParse(await c.req.json());
    if (!body.success) return c.json({ error: 'Paste a pattern to import.' }, 400);

    const userId = c.get('user').id;
    if ((await countImportsLastDay(userId)) >= DAILY_IMPORT_LIMIT) {
        return c.json(
            { error: `You've used your ${DAILY_IMPORT_LIMIT} AI conversions for today. Try again tomorrow.` },
            429
        );
    }

    const run = await mastra.getWorkflow('patternImportWorkflow').createRun();
    const result = await run.start({ inputData: body.data });

    // send traces to Langfuse before the serverless function stops
    await mastra.observability.flush();

    if (result.status !== 'success') {
        return c.json({ error: "Couldn't convert this pattern. Try again." }, 502);
    }

    await recordImport(userId, { valid: result.result.valid, attempts: result.result.attempts });
    return c.json(result.result);
});