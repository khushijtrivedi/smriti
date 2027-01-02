import { Hono } from 'hono';
import { z } from 'zod';
import { mastra } from '../ai/mastra.js';
import type { AiUseKind } from '../generated/prisma/client.js';
import { requireUser, type User } from '../middleware/require-user.js';
import { countAiUsesLastDay, DAILY_AI_LIMIT, recordAiUse } from '../services/ai-imports.js';
import { RequestContext } from '@mastra/core/request-context';

const ChatInput = z.object({
    message: z.string().trim().min(1).max(1000),
    pattern: z.string().max(20_000),
});

// which tool a chat message used → what we record it as
const TOOL_KINDS: Record<string, AiUseKind> = {
    importPattern: 'import',
    fixPattern: 'fix',
    designPattern: 'design',
    materials: 'materials',
    changePattern: 'fix',
};

export const chat = new Hono<{ Variables: { user: User } }>();

chat.use('*', requireUser);

chat.post('/', async (c) => {
    const body = ChatInput.safeParse(await c.req.json());
    if (!body.success) return c.json({ error: 'Type a message first.' }, 400);

    const userId = c.get('user').id;
    if ((await countAiUsesLastDay(userId)) >= DAILY_AI_LIMIT) {
        return c.json({ error: `You've used your ${DAILY_AI_LIMIT} AI uses for today. Try again tomorrow.` }, 429);
    }

    try {
        // the tools read the editor's pattern from here, so the AI never copies it
        const requestContext = new RequestContext();
        requestContext.set('pattern', body.data.pattern);

        const prompt = `Pattern in the editor:\n${body.data.pattern || '(empty)'}\n\nUser: ${body.data.message}`;
        const res = await mastra.getAgent('chatAgent').generate(prompt, { requestContext });

        // if a tool changed the pattern, send it back so the app can update the editor and 3D
        const toolResult = res.toolResults[0]?.payload;
        const result = toolResult?.result as
            | { pattern: string; notes: string[]; valid: boolean; errors: string[]; attempts: number }
            | undefined;

        const kind = (toolResult && TOOL_KINDS[toolResult.toolName]) || 'chat';
        await recordAiUse(userId, { kind, valid: result?.valid, attempts: result?.attempts });

        return c.json({ reply: res.text, result: result ?? null });
    } catch {
        return c.json({ error: "Couldn't answer right now. Try again." }, 502);
    } finally {
        // send traces to Langfuse before the serverless function stops
        await mastra.observability.flush();
    }
});