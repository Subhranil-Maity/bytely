import { Test, TestingModule } from '@nestjs/testing';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';

describe('ShortLinkAnalyticsService', () => {
  let service: ShortLinkAnalyticsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShortLinkAnalyticsService],
    }).compile();

    service = module.get<ShortLinkAnalyticsService>(ShortLinkAnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
