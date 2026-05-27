import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CACHE } from './redis.provider';

/**
 * Service providing cache operations using a Redis backend.
 * Provides set, get, delete, increment, and ttl functions.
 */
@Injectable()
export class CacheService {
  constructor(@Inject(REDIS_CACHE) private redis: Redis,) { }

  /**
   * Retrieves a parsed object of type T from the cache.
   * @param key - The cache key.
   * @returns The parsed object, or null if the key does not exist.
   */
  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  /**
   * Saves a value in the cache with an expiration time.
   * @param key - The cache key.
   * @param value - The value to store (will be stringified).
   * @param ttlSeconds - Expiration time in seconds.
   */
  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  /**
   * Deletes a key from the cache.
   * @param key - The cache key to remove.
   */
  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  /**
   * Increments the count for a key. If the key is new (count is 1),
   * sets the key's TTL.
   * @param key - The cache key to increment.
   * @param ttlSeconds - The TTL to apply if the key is newly created.
   * @returns The incremented value.
   */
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

  /**
   * Retrieves the remaining time to live (TTL) of a key.
   * @param key - The cache key.
   * @returns The remaining TTL in seconds, or -2 if the key does not exist.
   */
  async ttl(key: string): Promise<number> {
    return this.redis.ttl(key);
  }
}