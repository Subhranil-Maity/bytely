import { Test, TestingModule } from '@nestjs/testing';
import { AppService, frontendBaseUrl } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { CacheService } from './redis/cache.service';
import { redirectResponse, LinkNotFoundResponse } from './response.interceptor';

describe('AppService', () => {
  let service: AppService;
  let prisma: any;
  let cache: any;

  beforeEach(async () => {
    const mockPrisma = {
      shortMapping: {
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };
    const mockCache = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CacheService, useValue: mockCache },
      ],
    }).compile();

    service = module.get<AppService>(AppService);
    prisma = module.get<PrismaService>(PrismaService);
    cache = module.get<CacheService>(CacheService);
  });

  describe('rootResponce', () => {
    it('should return redirect response to frontendBaseUrl', () => {
      expect(service.rootResponce()).toEqual(redirectResponse(frontendBaseUrl));
    });
  });

  describe('getLink', () => {
    const slug = 'test-slug';

    it('should return expired response if cached link is expired and delete key', async () => {
      const now = new Date();
      const expiry = new Date(now.getTime() - 1000);
      cache.get.mockResolvedValue({
        expiry,
        redirectUrl: 'example.com',
        hasPassword: false,
        hasMaxVisits: false,
      });

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse(frontendBaseUrl + '/expired'));
      expect(cache.del).toHaveBeenCalledWith(`redirect_cache:${slug}`);
    });

    it('should redirect directly if cached link is valid, not password protected and not max visits', async () => {
      cache.get.mockResolvedValue({
        expiry: null,
        redirectUrl: 'example.com',
        hasPassword: false,
        hasMaxVisits: false,
      });

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse('https://example.com'));
      expect(prisma.shortMapping.update).toHaveBeenCalledWith({
        where: { shortCode: slug },
        data: {
          visitCount: { increment: 1 },
          lastUsedAt: expect.any(Date),
        },
      });
    });

    it('should return LinkNotFoundResponse if link is not in cache and not in DB', async () => {
      cache.get.mockResolvedValue(null);
      prisma.shortMapping.findFirst.mockResolvedValue(null);

      const result = await service.getLink(slug);
      expect(result).toEqual(LinkNotFoundResponse);
    });

    it('should redirect to verify password page if DB link is password protected', async () => {
      cache.get.mockResolvedValue(null);
      prisma.shortMapping.findFirst.mockResolvedValue({
        shortCode: slug,
        passwordHash: 'hashed-password',
      });

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse(frontendBaseUrl + '/verify?slug=' + slug));
    });

    it('should redirect to expired page if visitCount > maxVisits', async () => {
      cache.get.mockResolvedValue(null);
      prisma.shortMapping.findFirst.mockResolvedValue({
        shortCode: slug,
        visitCount: 6,
        maxVisits: 5,
        passwordHash: null,
      });

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse(frontendBaseUrl + '/expired'));
    });

    it('should redirect to expired page if link is expired in DB', async () => {
      cache.get.mockResolvedValue(null);
      prisma.shortMapping.findFirst.mockResolvedValue({
        shortCode: slug,
        visitCount: 2,
        maxVisits: null,
        passwordHash: null,
        expiration: new Date(Date.now() - 1000),
      });

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse(frontendBaseUrl + '/expired'));
    });

    it('should set cache, increment visit count, and redirect on valid DB link', async () => {
      cache.get.mockResolvedValue(null);
      const mockLink = {
        redirectUrl: 'https://google.com',
        passwordHash: null,
        maxVisits: null,
        expiration: null,
        visitCount: 1,
      };
      prisma.shortMapping.findFirst.mockResolvedValue(mockLink);

      const result = await service.getLink(slug);
      expect(result).toEqual(redirectResponse('https://google.com'));
      expect(cache.set).toHaveBeenCalledWith(`redirect_cache:${slug}`, {
        redirectUrl: 'https://google.com',
        hasPassward: false,
        hasMaxVisits: false,
        expiry: null,
      }, 300);
      expect(prisma.shortMapping.update).toHaveBeenCalledWith({
        where: { shortCode: slug },
        data: {
          visitCount: { increment: 1 },
          lastUsedAt: expect.any(Date),
        },
      });
    });
  });
});
