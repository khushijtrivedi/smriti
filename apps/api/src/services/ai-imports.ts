import { prisma } from '../db.js';
import type { AiUseKind } from '../generated/prisma/client.js';

// every AI use counts: each import and each chat message
export const DAILY_AI_LIMIT = 15;

export function countAiUsesLastDay(userId: string) {
    return prisma.aiImport.count({
        where: { userId, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
}

export function recordAiUse(userId: string, data: { kind: AiUseKind; valid?: boolean; attempts?: number }) {
    return prisma.aiImport.create({ data: { userId, ...data } });
}