import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ShortLinkAnalyticsService } from './shortlinkanalytics/shortlinkanalytics.service';
import { Request } from 'express';
import { sucessResponse, redirectResponse } from './response.interceptor';

describe('AppController', () => {
  let appController: AppController;
  let appService: jest.Mocked<AppService>;
  let shortLinkAnalyticsService: jest.Mocked<ShortLinkAnalyticsService>;

  beforeEach(async () => {
    const mockAppService = {
      getLink: jest.fn(),
      rootResponce: jest.fn(),
    };
    const mockShortLinkAnalyticsService = {
      trackShortLinkClick: jest.fn(),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        { provide: AppService, useValue: mockAppService },
        { provide: ShortLinkAnalyticsService, useValue: mockShortLinkAnalyticsService },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get(AppService) as any;
    shortLinkAnalyticsService = app.get(ShortLinkAnalyticsService) as any;
  });

  describe('getHello', () => {
    it('should return redirect response to frontend base url', () => {
      const mockRedirect = redirectResponse<string>('http://localhost:4000');
      appService.rootResponce.mockReturnValue(mockRedirect);

      expect(appController.getHello()).toEqual(mockRedirect);
      expect(appService.rootResponce).toHaveBeenCalled();
    });
  });

  describe('redirect', () => {
    it('should redirect and track click when link is successfully found', async () => {
      const slug = 'test-slug';
      const mockReq = {
        headers: {
          'x-forwarded-for': '127.0.0.1',
          'user-agent': 'Mozilla/5.0',
        },
        ip: '127.0.0.1',
      } as unknown as Request;

      const mockResponse = sucessResponse(undefined);
      appService.getLink.mockResolvedValue(mockResponse);

      const result = await appController.redirect(slug, mockReq);

      expect(result).toEqual(mockResponse);
      expect(appService.getLink).toHaveBeenCalledWith(slug);
      expect(shortLinkAnalyticsService.trackShortLinkClick).toHaveBeenCalledWith({
        slug,
        ip: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        language: null,
        referrer: null,
      });
    });

    it('should not track click when link response has an error', async () => {
      const slug = 'invalid-slug';
      const mockReq = {
        headers: {},
        ip: '127.0.0.1',
      } as unknown as Request;

      const mockResponse = { error: 'Link not found', status: 404 };
      appService.getLink.mockResolvedValue(mockResponse);

      const result = await appController.redirect(slug, mockReq);

      expect(result).toEqual(mockResponse);
      expect(appService.getLink).toHaveBeenCalledWith(slug);
      expect(shortLinkAnalyticsService.trackShortLinkClick).not.toHaveBeenCalled();
    });
  });
});
