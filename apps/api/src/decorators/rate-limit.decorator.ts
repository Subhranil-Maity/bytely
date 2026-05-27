import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rate_limit';

/**
 * Options for configuring rate limiting on a per-controller or per-route basis.
 */
export interface RateLimitOptions {
    /** The maximum number of requests allowed within the window. */
    limit: number;
    /** The rate limiting window duration in seconds. */
    ttlSeconds: number;
}

/**
 * Decorator to configure rate limit thresholds for routes or controllers.
 * @param options - Config options including request limit and ttl in seconds.
 */
export const RateLimit = (
    options: RateLimitOptions,
) => SetMetadata(RATE_LIMIT_KEY, options);