import { Queue } from 'bullmq';
import { getRedisConnectionOptions } from '../config/redis';
import { logger } from '../utils/logger';

let _queue: Queue | null = null;

export function getQRGenerationQueue(): Queue {
  if (!_queue) {
    _queue = new Queue('qr-generation', {
      connection: getRedisConnectionOptions(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    });
    logger.info('BullMQ queue initialized: qr-generation');
  }
  return _queue;
}

/**
 * Singleton queue instance — lazily initialised when first accessed.
 * Uses a Proxy so it can be imported at module load time without
 * triggering Redis connection before the server starts.
 */
export const qrGenerationQueue: Queue = new Proxy({} as Queue, {
  get(_target, prop: string | symbol) {
    const queue = getQRGenerationQueue();
    const value = (queue as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === 'function' ? value.bind(queue) : value;
  },
});
