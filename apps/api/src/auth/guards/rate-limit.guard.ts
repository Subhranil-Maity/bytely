import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import {
  RATE_LIMIT_KEY,
  RateLimitOptions,
} from '../../decorators/rate-limit.decorator';

import { CacheService } from '../../redis/cache.service';
import { SKIP_RATE_LIMIT } from '../../decorators/skip-rate-limit.decorator';

@Injectable()
export class RateLimitGuard implements CanActivate {

  constructor(
    private reflector: Reflector,
    private cache: CacheService,
  ) { }

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const handler = context.getHandler();
    const controller = context.getClass();

    const shouldSkip =
      this.reflector.get<boolean>(SKIP_RATE_LIMIT, handler) ??
      this.reflector.get<boolean>(SKIP_RATE_LIMIT, controller);

    if (shouldSkip) {
      return true;
    }

    const req = context
      .switchToHttp()
      .getRequest();

    const config =
      this.reflector.get<RateLimitOptions>(RATE_LIMIT_KEY, handler) ??
      this.reflector.get<RateLimitOptions>(RATE_LIMIT_KEY, controller);

    // default config
    const limit = config?.limit ?? (
      req.user ? 1000 : 100
    );

    const ttl = config?.ttlSeconds ?? 60;

    // tracker
    const tracker = req.user
      ? `user:${req.user.id}`
      : `ip:${req.ip}`;

    // unique bucket per controller + route
    const key =
      `ratelimit:${controller.name}:${handler.name}:${tracker}`;

    const current = await this.cache.increment(
      key,
      ttl,
    );
    const remaining = Math.max(
      0,
      limit - current,
    );
    const retryAfter =
      await this.cache.ttl(key);

    const reset =
      Math.floor(Date.now() / 1000) + retryAfter;

    context
      .switchToHttp()
      .getResponse()
      .set({
        'X-RateLimit-Limit': String(limit),
        'X-RateLimit-Remaining': String(remaining),
        'X-RateLimit-Reset': String(reset),
        'Retry-After': String(retryAfter),
        'X-RateLimit-Policy': `${limit};w=${ttl}`
      });

    if (current > limit) {
      throw new HttpException(
        'Too Many Requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}