import { Test, TestingModule } from '@nestjs/testing';
import { ShortLinkAnalyticsProcessor } from './shortlinkanalytics.processor';
import { PrismaService } from '../prisma/prisma.service';
import { Job } from 'bullmq';
import { TRACK_SHORT_LINK_CLICK } from './constants';
import * as analyticsService from './shortlinkanalytics.service';

describe('ShortLinkAnalyticsProcessor', () => {
  let processor: ShortLinkAnalyticsProcessor;
  let prisma: any;

  beforeEach(async () => {
    const mockPrisma = {
      shortMapping: {
        findUnique: jest.fn(),
      },
      shortLinkAnalytics: {
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShortLinkAnalyticsProcessor,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    processor = module.get<ShortLinkAnalyticsProcessor>(ShortLinkAnalyticsProcessor);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(processor).toBeDefined();
  });

  describe('process', () => {
    it('should handle TRACK_SHORT_LINK_CLICK job', async () => {
      const mockJob = {
        name: TRACK_SHORT_LINK_CLICK,
        data: {
          slug: 'test-slug',
          ip: '127.0.0.1',
          userAgent: 'Mozilla',
          language: 'en',
          referrer: 'direct',
        },
      } as unknown as Job;

      const findUniqueSpy = jest.spyOn(prisma.shortMapping, 'findUnique').mockResolvedValue({ id: 100 });
      const createSpy = jest.spyOn(prisma.shortLinkAnalytics, 'create').mockResolvedValue({});
      
      const generateAnalyticSpy = jest.spyOn(analyticsService, 'generateAnalytic').mockReturnValue({
        slug: 'test-slug',
        ip: '127.0.0.1',
        userAgent: 'Mozilla',
        referrer: 'direct',
        country: 'US',
        city: 'NY',
        timezone: 'EST',
        deviceType: 'desktop',
        deviceModel: 'unknown',
        os: 'Windows',
        osVersion: '10',
        browser: 'Chrome',
        browserVersion: '100',
        language: 'en',
      });

      await processor.process(mockJob);

      expect(findUniqueSpy).toHaveBeenCalledWith({ where: { shortCode: 'test-slug' } });
      expect(generateAnalyticSpy).toHaveBeenCalledWith(mockJob.data);
      expect(createSpy).toHaveBeenCalledWith({
        data: {
          shortMappingId: 100,
          ip: '127.0.0.1',
          userAgent: 'Mozilla',
          referrer: 'direct',
          country: 'US',
          city: 'NY',
          timezone: 'EST',
          deviceType: 'desktop',
          deviceModel: 'unknown',
          os: 'Windows',
          osVersion: '10',
          browser: 'Chrome',
          browserVersion: '100',
          language: 'en',
        },
      });
    });

    it('should log an error and return if shortMapping is not found', async () => {
      const mockJob = {
        name: TRACK_SHORT_LINK_CLICK,
        data: { slug: 'invalid-slug' },
      } as unknown as Job;

      const findUniqueSpy = jest.spyOn(prisma.shortMapping, 'findUnique').mockResolvedValue(null);
      const createSpy = jest.spyOn(prisma.shortLinkAnalytics, 'create');

      await processor.process(mockJob);

      expect(findUniqueSpy).toHaveBeenCalledWith({ where: { shortCode: 'invalid-slug' } });
      expect(createSpy).not.toHaveBeenCalled();
    });
  });
});
