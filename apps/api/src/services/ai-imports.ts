import { prisma } from '../db.js';

export const DAILY_IMPORT_LIMIT = 3;

export function countImportsLastDay(userId: string) {
    return prisma.aiImport.count({
        where: { userId, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
}

export function recordImport(userId: string, data: { valid: boolean; attempts: number }) {
    return prisma.aiImport.create({ data: { userId, ...data } });
}