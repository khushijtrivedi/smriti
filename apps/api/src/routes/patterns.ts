import { Hono } from 'hono';
import { z } from 'zod';
import { auth } from '../auth.js';
import { createPattern, deletePattern, getPattern, listPatterns, sharePattern, unsharePattern } from '../services/patterns.js';

type User = typeof auth.$Infer.Session.user;

const PatternInput = z.object({
  title: z.string().trim().min(1).max(120),
  text: z.string().min(1).max(20_000),
});

export const patterns = new Hono<{ Variables: { user: User } }>();

// Every route here needs a signed-in user
patterns.use('*', async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'Sign in to save patterns.' }, 401);
  c.set('user', session.user);
  await next();
});

patterns.get('/', async (c) => c.json(await listPatterns(c.get('user').id)));

patterns.post('/', async (c) => {
  const body = PatternInput.safeParse(await c.req.json());
  if (!body.success) return c.json({ error: 'A pattern needs a title and some text.' }, 400);
  return c.json(await createPattern(c.get('user').id, body.data), 201);
});

patterns.get('/:id', async (c) => {
  const pattern = await getPattern(c.get('user').id, c.req.param('id'));
  return pattern ? c.json(pattern) : c.json({ error: 'Pattern not found.' }, 404);
});

patterns.delete('/:id', async (c) => {
  const deleted = await deletePattern(c.get('user').id, c.req.param('id'));
  return deleted ? c.body(null, 204) : c.json({ error: 'Pattern not found.' }, 404);
});

patterns.post('/:id/share', async (c) => {
  const slug = await sharePattern(c.get('user').id, c.req.param('id'));
  return slug ? c.json({ slug }) : c.json({ error: 'Pattern not found.' }, 404);
});

patterns.delete('/:id/share', async (c) => {
  const ok = await unsharePattern(c.get('user').id, c.req.param('id'));
  return ok ? c.body(null, 204) : c.json({ error: 'Pattern not found.' }, 404);
});