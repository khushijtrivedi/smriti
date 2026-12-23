import { createMiddleware } from 'hono/factory';
import { auth } from '../auth.js';

export type User = typeof auth.$Infer.Session.user;

export const requireUser = createMiddleware<{ Variables: { user: User } }>(async (c, next) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: 'Sign in to continue.' }, 401);
    c.set('user', session.user);
    await next();
});