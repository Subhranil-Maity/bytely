import { Inject } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CACHE } from './redis.provider';

export class CacheService {
  constructor(@Inject(REDIS_CACHE) private redis: Redis,) { }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }
  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }
  async increment(
    key: string,
    ttlSeconds: number,
  ): Promise<number> {

    const count = await this.redis.incr(key);

    if (count === 1) {
      await this.redis.expire(
        key,
        ttlSeconds,
      );
    }

    return count;
  }
  async ttl(key: string): Promise<number> {
    return this.redis.ttl(key);
  }
}