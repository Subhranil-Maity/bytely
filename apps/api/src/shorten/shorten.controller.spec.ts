import { Test, TestingModule } from '@nestjs/testing';
import { ShortenController } from './shorten.controller';
import { ShortenService } from './shorten.service';
import { sucessResponse } from '../response.interceptor';

describe('ShortenController', () => {
  let controller: ShortenController;
  let service: jest.Mocked<ShortenService>;

  beforeEach(async () => {
    const mockShortenService = {
      create: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
      getAllLinks: jest.fn(),
      getLinks: jest.fn(),
      customAliasAvailable: jest.fn(),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShortenController],
      providers: [
        { provide: ShortenService, useValue: mockShortenService },
      ],
    }).compile();

    controller = module.get<ShortenController>(ShortenController);
    service = module.get(ShortenService) as any;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.create with dto and userId when authenticated', async () => {
      const dto = { redirectUrl: 'http://example.com' };
      const req = { user: { id: 1 } };
      service.create.mockResolvedValue(sucessResponse({ id: 1, shortCode: 'abc', ...dto } as any));

      const result = await controller.create(dto, req);
      expect(result).toBeDefined();
      expect(service.create).toHaveBeenCalledWith(dto, 1);
    });

    it('should call service.create with dto and null when guest', async () => {
      const dto = { redirectUrl: 'http://example.com' };
      const req = {};
      service.create.mockResolvedValue(sucessResponse({ id: 1, shortCode: 'abc', ...dto } as any));

      const result = await controller.create(dto, req);
      expect(service.create).toHaveBeenCalledWith(dto, null);
    });
  });

  describe('deleteShortedLink', () => {
    it('should call service.delete with slug and user id', async () => {
      const user = { id: 42 };
      service.delete.mockResolvedValue(sucessResponse({ message: 'Deleted' }));

      const result = await controller.deleteShortedLink(user, 'some-slug');
      expect(result).toEqual(sucessResponse({ message: 'Deleted' }));
      expect(service.delete).toHaveBeenCalledWith('some-slug', 42);
    });
  });

  describe('updateShortedLink', () => {
    it('should call service.update with slug, user id, and dto', async () => {
      const user = { id: 42 };
      const dto = { redirectUrl: 'http://new.com' };
      service.update.mockResolvedValue(sucessResponse({ id: 1, shortCode: 'some-slug', ...dto } as any));

      const result = await controller.updateShortedLink(user, 'some-slug', dto);
      expect(service.update).toHaveBeenCalledWith('some-slug', 42, dto);
    });
  });

  describe('getAllLinks', () => {
    it('should call service.getAllLinks with user id', async () => {
      const user = { id: 42, userName: 'user', createdAt: new Date() };
      service.getAllLinks.mockResolvedValue([{ id: 1, shortCode: 'slug' }] as any);

      const result = await controller.getAllLinks(user);
      expect(result).toEqual([{ id: 1, shortCode: 'slug' }]);
      expect(service.getAllLinks).toHaveBeenCalledWith(42);
    });
  });

  describe('getLinks', () => {
    it('should call service.getLinks with user id and skip/take values', async () => {
      const user = { id: 42, userName: 'user', createdAt: new Date() };
      const response = { skip: 0, take: 5, links: [], total: 0, nextCursor: null };
      service.getLinks.mockResolvedValue(sucessResponse(response));

      const result = await controller.getLinks(user, '0', '5');
      expect(result).toEqual(sucessResponse(response));
      expect(service.getLinks).toHaveBeenCalledWith(42, '0', '5');
    });
  });

  describe('CustomAliasAvailable', () => {
    it('should call service.customAliasAvailable with slug and user id', async () => {
      const user = { id: 42 };
      service.customAliasAvailable.mockResolvedValue({ isAvailable: true });

      const result = await controller.CustomAliasAvailable(user, 'custom-slug');
      expect(result).toEqual({ isAvailable: true });
      expect(service.customAliasAvailable).toHaveBeenCalledWith('custom-slug', 42);
    });
  });

  describe('verify', () => {
    it('should call service.verify with body and user', async () => {
      const user = { id: 42, userName: 'user', createdAt: new Date() };
      const body = { slug: 'slug', password: 'password' };
      const response = { success: true, data: 'http://redirect.com', error: null };
      service.verify.mockResolvedValue(sucessResponse(response));

      const result = await controller.verify(body, user);
      expect(result).toEqual(sucessResponse(response));
      expect(service.verify).toHaveBeenCalledWith(body, user);
    });
  });
});
