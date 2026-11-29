import { Hono } from 'hono';
import { getSharedPattern } from '../services/patterns.js';

export const share = new Hono();

share.get('/:slug', async (c) => {
  const p = await getSharedPattern(c.req.param('slug'));
  if (!p) return c.json({ error: 'This pattern is not shared, or the link is wrong.' }, 404);
  return c.json({ title: p.title, text: p.text, updatedAt: p.updatedAt, author: p.user.name });
});