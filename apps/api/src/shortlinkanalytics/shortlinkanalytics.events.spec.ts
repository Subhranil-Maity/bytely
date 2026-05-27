import { Test, TestingModule } from '@nestjs/testing';
import { ShortLinkAnalyticsEvents } from './shortlinkanalytics.events';
import { QueueEvents } from 'bullmq';

jest.mock('bullmq', () => {
  return {
    QueueEvents: jest.fn().mockImplementation(() => {
      return {
        on: jest.fn(),
      };
    }),
  };
});

describe('ShortLinkAnalyticsEvents', () => {
  let service: ShortLinkAnalyticsEvents;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShortLinkAnalyticsEvents],
    }).compile();

    service = module.get<ShortLinkAnalyticsEvents>(ShortLinkAnalyticsEvents);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize QueueEvents onModuleInit', () => {
    service.onModuleInit();
    expect(QueueEvents).toHaveBeenCalled();
  });
});
