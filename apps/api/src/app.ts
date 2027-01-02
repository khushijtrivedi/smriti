import { Hono } from 'hono';
import { auth } from './auth.js';
import { patterns } from './routes/patterns.js';
import { share } from './routes/share.js';
import { importPattern } from './routes/import.js';
import { chat } from './routes/chat.js';
import { fixPattern } from './routes/fix.js';

export const app = new Hono().basePath('/api');

app.get('/health', (c) => c.json({ ok: true }));
app.on(['GET', 'POST'], '/auth/*', (c) => auth.handler(c.req.raw));
app.route('/patterns', patterns);
app.route('/share', share);
app.route('/import', importPattern);
app.route('/chat', chat);
app.route('/fix', fixPattern);