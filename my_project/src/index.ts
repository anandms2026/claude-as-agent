import { logger } from '@/utils/logger';
import { apiService } from '@/services/api';
import { authService } from '@/services/auth';
import { prisma } from '@/services/database';

export { apiService, authService, prisma };
export * from '@/types';

logger.info('Application modules initialized', {
  env: process.env.NODE_ENV ?? 'unknown',
});
