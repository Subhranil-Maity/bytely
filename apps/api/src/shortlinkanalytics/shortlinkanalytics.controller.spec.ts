import { Test, TestingModule } from '@nestjs/testing';
import { ShortlinkanalyticsController } from './shortlinkanalytics.controller';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';
import { sucessResponse } from '../response.interceptor';

describe('ShortlinkanalyticsController', () => {
  let controller: ShortlinkanalyticsController;
  let service: jest.Mocked<ShortLinkAnalyticsService>;

  beforeEach(async () => {
    const mockShortLinkAnalyticsService = {
      getAnalytics: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShortlinkanalyticsController],
      providers: [
        { provide: ShortLinkAnalyticsService, useValue: mockShortLinkAnalyticsService },
      ],
    }).compile();

    controller = module.get<ShortlinkanalyticsController>(ShortlinkanalyticsController);
    service = module.get(ShortLinkAnalyticsService) as any;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAnalytics', () => {
    it('should call shortlinkanalyticsService.getAnalytics with user ID and slug', async () => {
      const user = { id: 42, userName: 'user', createdAt: new Date() };
      const slug = 'test-slug';
      const mockResult = {
        totalClicks: 0,
        totalUniqueClicks: 0,
        GeoClickRecord: [],
        ReferrerClickRecord: [],
        BrowserClickRecord: [],
        OsClickRecord: [],
        DeviceClickRecord: [],
        LanguageClickRecord: [],
        TimeZoneClinkRecord: [],
      };
      service.getAnalytics.mockResolvedValue(sucessResponse(mockResult));

      const result = await controller.getAnalytics(user, slug);

      expect(result).toEqual(sucessResponse(mockResult));
      expect(service.getAnalytics).toHaveBeenCalledWith(42, slug);
    });
  });
});
