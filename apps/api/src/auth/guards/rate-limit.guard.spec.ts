import { RateLimitGuard } from './rate-limit.guard';
import { Reflector } from '@nestjs/core';
import { CacheService } from '../../redis/cache.service';
import { ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';

describe('RateLimitGuard', () => {
  let guard: RateLimitGuard;
  let reflector: jest.Mocked<Reflector>;
  let cache: jest.Mocked<CacheService>;
  let mockRequest: any;
  let mockResponse: any;
  let mockContext: ExecutionContext;

  beforeEach(() => {
    reflector = {
      get: jest.fn(),
    } as any;
    cache = {
      increment: jest.fn(),
      ttl: jest.fn(),
    } as any;
    guard = new RateLimitGuard(reflector, cache);

    mockRequest = {
      ip: '127.0.0.1',
      headers: {},
      user: null,
    };
    mockResponse = {
      set: jest.fn(),
    };
    mockContext = {
      getHandler: jest.fn().mockReturnValue({ name: 'testHandler' }),
      getClass: jest.fn().mockReturnValue({ name: 'TestController' }),
      switchToHttp: () => ({
        getRequest: () => mockRequest,
        getResponse: () => mockResponse,
      }),
    } as unknown as ExecutionContext;
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should skip rate limiting if SKIP_RATE_LIMIT metadata is set', async () => {
    reflector.get.mockImplementation((key) => {
      if (key === 'skip_rate_limit') return true;
      return null;
    });

    const result = await guard.canActivate(mockContext);
    expect(result).toBe(true);
    expect(cache.increment).not.toHaveBeenCalled();
  });

  it('should apply rate limits for guest users using IP address', async () => {
    reflector.get.mockReturnValue(null); // No custom rate limits or skip metadata
    cache.increment.mockResolvedValue(5);
    cache.ttl.mockResolvedValue(30);

    const result = await guard.canActivate(mockContext);

    expect(result).toBe(true);
    expect(cache.increment).toHaveBeenCalledWith('ratelimit:TestController:testHandler:ip:127.0.0.1', 60);
    expect(mockResponse.set).toHaveBeenCalledWith({
      'X-RateLimit-Limit': '100',
      'X-RateLimit-Remaining': '95',
      'X-RateLimit-Reset': expect.any(String),
      'Retry-After': '30',
      'X-RateLimit-Policy': '100;w=60',
    });
  });

  it('should apply default rate limits for authenticated users using user ID', async () => {
    mockRequest.user = { id: 42 };
    reflector.get.mockReturnValue(null);
    cache.increment.mockResolvedValue(10);
    cache.ttl.mockResolvedValue(45);

    const result = await guard.canActivate(mockContext);

    expect(result).toBe(true);
    expect(cache.increment).toHaveBeenCalledWith('ratelimit:TestController:testHandler:user:42', 60);
    expect(mockResponse.set).toHaveBeenCalledWith({
      'X-RateLimit-Limit': '1000',
      'X-RateLimit-Remaining': '990',
      'X-RateLimit-Reset': expect.any(String),
      'Retry-After': '45',
      'X-RateLimit-Policy': '1000;w=60',
    });
  });

  it('should use custom rate limit options from metadata', async () => {
    reflector.get.mockImplementation((key) => {
      if (key === 'rate_limit') return { limit: 10, ttlSeconds: 30 };
      return null;
    });
    cache.increment.mockResolvedValue(2);
    cache.ttl.mockResolvedValue(15);

    const result = await guard.canActivate(mockContext);

    expect(result).toBe(true);
    expect(cache.increment).toHaveBeenCalledWith('ratelimit:TestController:testHandler:ip:127.0.0.1', 30);
    expect(mockResponse.set).toHaveBeenCalledWith({
      'X-RateLimit-Limit': '10',
      'X-RateLimit-Remaining': '8',
      'X-RateLimit-Reset': expect.any(String),
      'Retry-After': '15',
      'X-RateLimit-Policy': '10;w=30',
    });
  });

  it('should throw HttpException with HttpStatus.TOO_MANY_REQUESTS when limit is exceeded', async () => {
    reflector.get.mockReturnValue(null);
    cache.increment.mockResolvedValue(101); // Exceeds default guest limit of 100
    cache.ttl.mockResolvedValue(10);

    await expect(guard.canActivate(mockContext)).rejects.toThrow(
      new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS)
    );

    expect(mockResponse.set).toHaveBeenCalledWith({
      'X-RateLimit-Limit': '100',
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': expect.any(String),
      'Retry-After': '10',
      'X-RateLimit-Policy': '100;w=60',
    });
  });
});
