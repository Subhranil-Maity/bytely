import Redis from 'ioredis';

export const REDIS_CACHE = 'REDIS_CACHE';
const redisConnection = {
    host: process.env.REDIS_HOST || "localhost",
    port: Number(process.env.REDIS_PORT) || 6379,
}
export const RedisCacheProvider = {
    provide: REDIS_CACHE,
    useFactory: () => {
        return new Redis(redisConnection);
    },
};