import IORedis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

let redisClient: IORedis | null = null;

export function getRedisClient(): IORedis {
  if (!redisClient) {
    const options: RedisOptions = {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
    };
    if (env.REDIS_PASSWORD) {
      options.password = env.REDIS_PASSWORD;
    }
    redisClient = new IORedis(options);

    redisClient.on('connect', () => logger.info('Redis connected'));
    redisClient.on('error', (err) => logger.error('Redis error:', err));
    redisClient.on('close', () => logger.warn('Redis connection closed'));
  }
  return redisClient;
}

export async function connectRedis(): Promise<void> {
  try {
    const client = getRedisClient();
    if (typeof client.connect === 'function') {
      await client.connect();
    }
  } catch (error) {
    logger.warn('Redis unavailable, continuing without caching:', error);
  }
}

/** Connection options for BullMQ (avoids ioredis version mismatch). */
export function getRedisConnectionOptions(): { host: string; port: number; password?: string } {
  const opts: { host: string; port: number; password?: string } = {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
  };
  if (env.REDIS_PASSWORD) opts.password = env.REDIS_PASSWORD;
  return opts;
}
