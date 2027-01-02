import { Hono } from 'hono';
import { z } from 'zod';
import { mastra } from '../ai/mastra.js';
import { requireUser, type User } from '../middleware/require-user.js';
import { countAiUsesLastDay, DAILY_AI_LIMIT, recordAiUse } from '../services/ai-imports.js';

const FixInput = z.object({
    pattern: z.string().trim().min(1).max(20_000),
});

export const fixPattern = new Hono<{ Variables: { user: User } }>();

fixPattern.use('*', requireUser);

fixPattern.post('/', async (c) => {
    const body = FixInput.safeParse(await c.req.json());
    if (!body.success) return c.json({ error: 'There is no pattern to fix.' }, 400);

    const userId = c.get('user').id;
    if ((await countAiUsesLastDay(userId)) >= DAILY_AI_LIMIT) {
        return c.json({ error: `You've used your ${DAILY_AI_LIMIT} AI uses for today. Try again tomorrow.` }, 429);
    }

    const run = await mastra.getWorkflow('patternFixWorkflow').createRun();
    const result = await run.start({ inputData: body.data });

    // send traces to Langfuse before the serverless function stops
    await mastra.observability.flush();

    if (result.status !== 'success') {
        return c.json({ error: "Couldn't fix this pattern. Try again." }, 502);
    }

    await recordAiUse(userId, { kind: 'fix', valid: result.result.valid, attempts: result.result.attempts });
    return c.json(result.result);
});