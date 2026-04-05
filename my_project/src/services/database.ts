import { PrismaClient } from '@prisma/client';

import { logger } from '@/utils/logger';

// Re-use the single PrismaClient instance across hot-reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
    ],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

prisma.$on('error', (e) => {
  logger.error('Prisma error', { message: e.message, target: e.target });
});

prisma.$on('warn', (e) => {
  logger.warn('Prisma warning', { message: e.message, target: e.target });
});

export const db = {
  /**
   * Find a single record by primary key; returns null if not found.
   */
  async findById<T>(
    model: { findUnique: (args: { where: { id: string } }) => Promise<T | null> },
    id: string,
  ): Promise<T | null> {
    return model.findUnique({ where: { id } });
  },

  /**
   * Paginate any Prisma model.
   * Returns { items, total, page, pageSize }.
   */
  async paginate<T>(
    model: {
      findMany: (args: { skip: number; take: number; orderBy?: unknown }) => Promise<T[]>;
      count: () => Promise<number>;
    },
    page: number,
    pageSize: number,
  ): Promise<{ items: T[]; total: number; page: number; pageSize: number }> {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      model.findMany({ skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      model.count(),
    ]);
    return { items, total, page, pageSize };
  },

  /**
   * Soft-delete: set deletedAt timestamp rather than removing the row.
   */
  async softDelete(
    model: { update: (args: { where: { id: string }; data: { deletedAt: Date } }) => Promise<unknown> },
    id: string,
  ): Promise<void> {
    await model.update({ where: { id }, data: { deletedAt: new Date() } });
  },
};
