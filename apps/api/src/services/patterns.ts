import { prisma } from '../db.js';
import { nanoid } from 'nanoid';

export function listPatterns(userId: string) {
  return prisma.pattern.findMany({
    where: { userId },
    select: { id: true, title: true, shareSlug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });
}

export function getPattern(userId: string, id: string) {
  return prisma.pattern.findFirst({ where: { id, userId } });
}

export function createPattern(userId: string, data: { title: string; text: string }) {
  return prisma.pattern.create({ data: { ...data, userId } });
}

// Only deletes it if it's this user's pattern
export async function deletePattern(userId: string, id: string) {
  const { count } = await prisma.pattern.deleteMany({ where: { id, userId } });
  return count > 0;
}

// Shared = has a code. Sharing again keeps the same link.
export async function sharePattern(userId: string, id: string) {
  const pattern = await getPattern(userId, id);
  if (!pattern) return null;
  if (pattern.shareSlug) return pattern.shareSlug;
  const updated = await prisma.pattern.update({ where: { id }, data: { shareSlug: nanoid(10) } });
  return updated.shareSlug;
}

export async function unsharePattern(userId: string, id: string) {
  const { count } = await prisma.pattern.updateMany({ where: { id, userId }, data: { shareSlug: null } });
  return count > 0;
}

// Public: anyone with the code, no sign-in
export function getSharedPattern(slug: string) {
  return prisma.pattern.findUnique({
    where: { shareSlug: slug },
    select: { title: true, text: true, updatedAt: true, user: { select: { name: true } } },
  });
}