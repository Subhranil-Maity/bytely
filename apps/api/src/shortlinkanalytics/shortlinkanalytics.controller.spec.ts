import { Test, TestingModule } from '@nestjs/testing';
import { ShortlinkanalyticsController } from './shortlinkanalytics.controller';

describe('ShortlinkanalyticsController', () => {
  let controller: ShortlinkanalyticsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShortlinkanalyticsController],
    }).compile();

    controller = module.get<ShortlinkanalyticsController>(ShortlinkanalyticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
