import { Test, TestingModule } from '@nestjs/testing';
import { ShortLinkAnalyticsService, getPreAnalytics, generateAnalytic, compileAnalyticsResult } from './shortlinkanalytics.service';
import { CacheService } from '../redis/cache.service';
import { PrismaService } from '../prisma/prisma.service';
import { getQueueToken } from '@nestjs/bullmq';
import { SHORT_ANALYTICS_QUEUE, TRACK_SHORT_LINK_CLICK } from './constants';
import { mockAnalyticsResponse } from './mock';
import { sucessResponse, LinkNotFoundResponse } from '../response.interceptor';
import { Request } from 'express';
import geoip from 'geoip-lite';

jest.mock('geoip-lite', () => ({
  lookup: jest.fn(),
}));

describe('ShortLinkAnalyticsService', () => {
  let service: ShortLinkAnalyticsService;
  let cacheService: any;
  let prisma: any;
  let queue: any;

  beforeEach(async () => {
    const mockCache = {
      get: jest.fn(),
      set: jest.fn(),
    };
    const mockPrisma = {
      shortMapping: {
        findUnique: jest.fn(),
      },
      shortLinkAnalytics: {
        findMany: jest.fn(),
      },
    };
    const mockQueue = {
      add: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShortLinkAnalyticsService,
        { provide: CacheService, useValue: mockCache },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: getQueueToken(SHORT_ANALYTICS_QUEUE), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<ShortLinkAnalyticsService>(ShortLinkAnalyticsService);
    cacheService = module.get<CacheService>(CacheService);
    prisma = module.get<PrismaService>(PrismaService);
    queue = module.get(getQueueToken(SHORT_ANALYTICS_QUEUE));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAnalytics', () => {
    it('should return mock analytics response if slug starts with __mock__', async () => {
      const result = await service.getAnalytics(1, '__mock__slug');
      expect(result).toEqual(sucessResponse(mockAnalyticsResponse));
    });

    it('should return cached analytics if cache hit occurs', async () => {
      const cachedData = { totalClicks: 10, totalUniqueClicks: 8 };
      cacheService.get.mockResolvedValue(cachedData);

      const result = await service.getAnalytics(1, 'test-slug');
      expect(result).toEqual(sucessResponse(expect.objectContaining(cachedData)));
      expect(cacheService.get).toHaveBeenCalledWith('short_analytics:1:test-slug');
    });

    it('should return LinkNotFoundResponse if slug is not found in database', async () => {
      cacheService.get.mockResolvedValue(null);
      prisma.shortMapping.findUnique.mockResolvedValue(null);

      const result = await service.getAnalytics(1, 'invalid-slug');
      expect(result).toEqual(LinkNotFoundResponse);
    });

    it('should compile, cache and return analytics if cache miss occurs', async () => {
      cacheService.get.mockResolvedValue(null);
      prisma.shortMapping.findUnique.mockResolvedValue({ id: 100, shortCode: 'test-slug' });
      
      const mockRawAnalytics = [
        {
          id: 1,
          country: 'India',
          city: 'Kolkata',
          referrer: 'https://google.com',
          browser: 'Chrome',
          os: 'Windows',
          deviceType: 'desktop',
          deviceModel: 'unknown',
          language: 'en',
          timezone: 'Asia/Kolkata',
          shortMappingId: 100,
          timestamp: new Date(),
          ip: '192.168.1.1',
          userAgent: 'Mozilla',
          osVersion: '10',
          browserVersion: '120',
        },
      ];
      prisma.shortLinkAnalytics.findMany.mockResolvedValue(mockRawAnalytics);

      const result = await service.getAnalytics(1, 'test-slug');
      expect(result.data).toBeDefined();
      expect(result.data!.totalClicks).toBe(1);
      expect(result.data!.totalUniqueClicks).toBe(1);
      expect(cacheService.set).toHaveBeenCalledWith(
        'short_analytics:1:test-slug',
        expect.any(Object),
        600
      );
    });
  });

  describe('trackShortLinkClick', () => {
    it('should push tracking job to BullMQ queue', async () => {
      const data = {
        slug: 'test-slug',
        ip: '127.0.0.1',
        userAgent: 'agent',
        language: 'en',
        referrer: 'ref',
      };
      await service.trackShortLinkClick(data);

      expect(queue.add).toHaveBeenCalledWith(
        TRACK_SHORT_LINK_CLICK,
        data,
        expect.any(Object)
      );
    });
  });
});

describe('getPreAnalytics helper', () => {
  it('should correctly extract IP and request headers', () => {
    const mockReq = {
      headers: {
        'x-forwarded-for': '1.2.3.4, 5.6.7.8',
        'user-agent': 'chrome',
        'accept-language': 'en-US',
        'referer': 'http://source.com',
      },
      ip: '127.0.0.1',
    } as unknown as Request;

    const pre = getPreAnalytics(mockReq, 'slug');
    expect(pre).toEqual({
      slug: 'slug',
      ip: '1.2.3.4',
      userAgent: 'chrome',
      language: 'en-US',
      referrer: 'http://source.com',
    });
  });
});

describe('generateAnalytic helper', () => {
  it('should enrich analytics payload with geoip and ua parsing', () => {
    (geoip.lookup as jest.Mock).mockReturnValue({
      country: 'US',
      city: 'Seattle',
      timezone: 'America/Los_Angeles',
    });

    const enriched = generateAnalytic({
      slug: 'slug',
      ip: '8.8.8.8',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      language: 'en',
      referrer: 'http://ref.com',
    });

    expect(enriched.country).toBe('US');
    expect(enriched.city).toBe('Seattle');
    expect(enriched.os).toBe('Windows');
  });
});

describe('compileAnalyticsResult helper', () => {
  it('should compile raw rows into aggregated stats', () => {
    const now = new Date();
    const rows = [
      {
        id: 1,
        country: 'US',
        city: 'New York',
        referrer: 'direct',
        browser: 'Chrome',
        os: 'Windows',
        deviceType: 'desktop',
        deviceModel: 'unknown',
        language: 'en',
        timezone: 'America/New_York',
        shortMappingId: 1,
        timestamp: now,
        ip: '1.1.1.1',
        userAgent: 'ua1',
        osVersion: '10',
        browserVersion: '100',
      },
      {
        id: 2,
        country: 'US',
        city: 'New York',
        referrer: 'direct',
        browser: 'Chrome',
        os: 'Windows',
        deviceType: 'desktop',
        deviceModel: 'unknown',
        language: 'en',
        timezone: 'America/New_York',
        shortMappingId: 1,
        timestamp: now,
        ip: '1.1.1.1', // duplicate IP
        userAgent: 'ua1',
        osVersion: '10',
        browserVersion: '100',
      },
    ];

    const result = compileAnalyticsResult(rows);
    expect(result.totalClicks).toBe(2);
    expect(result.totalUniqueClicks).toBe(1);
    expect(result.GeoClickRecord).toEqual([
      { country: 'US', city: 'New York', clicks: 2 },
    ]);
  });
});
