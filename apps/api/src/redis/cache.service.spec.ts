import { Test, TestingModule } from '@nestjs/testing';
import { CacheService } from './cache.service';
import { REDIS_CACHE } from './redis.provider';

describe('CacheService', () => {
  let service: CacheService;
  let mockRedis: any;

  beforeEach(async () => {
    mockRedis = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      incr: jest.fn(),
      expire: jest.fn(),
      ttl: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheService,
        { provide: REDIS_CACHE, useValue: mockRedis },
      ],
    }).compile();

    service = module.get<CacheService>(CacheService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get', () => {
    it('should return null when key does not exist', async () => {
      mockRedis.get.mockResolvedValue(null);
      const result = await service.get('test-key');
      expect(result).toBeNull();
      expect(mockRedis.get).toHaveBeenCalledWith('test-key');
    });

    it('should return parsed JSON when key exists', async () => {
      const data = { foo: 'bar' };
      mockRedis.get.mockResolvedValue(JSON.stringify(data));
      const result = await service.get('test-key');
      expect(result).toEqual(data);
      expect(mockRedis.get).toHaveBeenCalledWith('test-key');
    });
  });

  describe('set', () => {
    it('should call redis.set with JSON stringified value and expiry', async () => {
      const data = { foo: 'bar' };
      await service.set('test-key', data, 60);
      expect(mockRedis.set).toHaveBeenCalledWith('test-key', JSON.stringify(data), 'EX', 60);
    });
  });

  describe('del', () => {
    it('should call redis.del with key', async () => {
      await service.del('test-key');
      expect(mockRedis.del).toHaveBeenCalledWith('test-key');
    });
  });

  describe('increment', () => {
    it('should increment key and set expire if new count is 1', async () => {
      mockRedis.incr.mockResolvedValue(1);
      const result = await service.increment('rate-key', 30);
      expect(result).toBe(1);
      expect(mockRedis.incr).toHaveBeenCalledWith('rate-key');
      expect(mockRedis.expire).toHaveBeenCalledWith('rate-key', 30);
    });

    it('should increment key and NOT set expire if count is greater than 1', async () => {
      mockRedis.incr.mockResolvedValue(5);
      const result = await service.increment('rate-key', 30);
      expect(result).toBe(5);
      expect(mockRedis.incr).toHaveBeenCalledWith('rate-key');
      expect(mockRedis.expire).not.toHaveBeenCalled();
    });
  });

  describe('ttl', () => {
    it('should return redis.ttl value', async () => {
      mockRedis.ttl.mockResolvedValue(45);
      const result = await service.ttl('test-key');
      expect(result).toBe(45);
      expect(mockRedis.ttl).toHaveBeenCalledWith('test-key');
    });
  });
});
