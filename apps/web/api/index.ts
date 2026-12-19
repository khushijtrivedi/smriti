import { app } from '../../api/src/app.js';

// Vercel calls this for every /api/* request; Hono routes it the same way as locally
const handler = (req: Request) => app.fetch(req);

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;