import { Test, TestingModule } from '@nestjs/testing';
import { ShortenService } from './shorten.service';
import { PrismaService } from '../prisma/prisma.service';
import { sucessResponse, errorResponse, LinkNotFoundResponse, LinkExpiredResponse } from '../response.interceptor';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('ShortenService', () => {
  let service: ShortenService;
  let prisma: any;

  beforeEach(async () => {
    const mockPrisma = {
      shortMapping: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShortenService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ShortenService>(ShortenService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('verify', () => {
    const body = { slug: 'test-slug', password: 'pass' };

    it('should return LinkNotFoundResponse if link does not exist', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue(null);
      const result = await service.verify(body, null);
      expect(result).toEqual(LinkNotFoundResponse);
    });

    it('should return LinkExpiredResponse if maxVisits is reached', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue({
        shortCode: 'test-slug',
        maxVisits: 5,
        visitCount: 5,
      });
      const result = await service.verify(body, null);
      expect(result).toEqual(LinkExpiredResponse);
    });

    it('should return LinkExpiredResponse if link has expired', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue({
        shortCode: 'test-slug',
        expiration: new Date(Date.now() - 1000),
        visitCount: 0,
      });
      const result = await service.verify(body, null);
      expect(result).toEqual(LinkExpiredResponse);
    });

    it('should allow access and increment count if no password', async () => {
      const mockLink = {
        id: 1,
        shortCode: 'test-slug',
        redirectUrl: 'http://ok.com',
        passwordHash: null,
      };
      prisma.shortMapping.findFirst.mockResolvedValue(mockLink);
      prisma.shortMapping.update.mockResolvedValue({});

      const result = await service.verify(body, null);
      expect(result.data).toEqual({
        success: true,
        data: 'http://ok.com',
        error: null,
      });
      expect(prisma.shortMapping.update).toHaveBeenCalled();
    });

    it('should allow owner access without checking password', async () => {
      const mockLink = {
        id: 1,
        shortCode: 'test-slug',
        redirectUrl: 'http://ok.com',
        passwordHash: 'hashed_password',
        userId: 42,
      };
      prisma.shortMapping.findFirst.mockResolvedValue(mockLink);
      prisma.shortMapping.update.mockResolvedValue({});

      const result = await service.verify(body, { id: 42, userName: 'owner', createdAt: new Date() });
      expect(result.data).toEqual({
        success: true,
        data: 'http://ok.com',
        error: null,
      });
      expect(prisma.shortMapping.update).toHaveBeenCalled();
    });

    it('should return success true on correct password', async () => {
      const mockLink = {
        id: 1,
        shortCode: 'test-slug',
        redirectUrl: 'http://ok.com',
        passwordHash: 'hashed_password',
        userId: 42,
      };
      prisma.shortMapping.findFirst.mockResolvedValue(mockLink);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.shortMapping.update.mockResolvedValue({});

      const result = await service.verify(body, null);
      expect(result.data).toEqual({
        success: true,
        data: 'http://ok.com',
        error: null,
      });
    });

    it('should return success false on incorrect password', async () => {
      const mockLink = {
        id: 1,
        shortCode: 'test-slug',
        redirectUrl: 'http://ok.com',
        passwordHash: 'hashed_password',
        userId: 42,
      };
      prisma.shortMapping.findFirst.mockResolvedValue(mockLink);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.verify(body, null);
      expect(result.data).toEqual({
        success: false,
        data: null,
        error: 'Invalid password',
      });
    });
  });

  describe('getLinks', () => {
    it('should return error response for invalid skip/take values', async () => {
      const result = await service.getLinks(1, '-1', '10');
      expect(result).toEqual(errorResponse('Invalid skip or take value', 400));
    });

    it('should return paginated list on valid values', async () => {
      const now = new Date();
      const mockLinks = [
        {
          id: 1,
          shortCode: 'slug',
          redirectUrl: 'http://example.com',
          expiration: null,
          maxVisits: null,
          visitCount: 0,
          createdAt: now,
          lastUsedAt: null,
          userId: 1,
        },
      ];
      prisma.shortMapping.findMany.mockResolvedValue(mockLinks);
      prisma.shortMapping.count.mockResolvedValue(1);

      const result = await service.getLinks(1, '0', '10');
      expect(result.data).toEqual({
        skip: 0,
        take: 10,
        links: [
          {
            ...mockLinks[0],
            createdAt: now.toISOString(),
          },
        ],
        total: 1,
        nextCursor: null,
      });
    });
  });

  describe('customAliasAvailable', () => {
    it('should return true if alias is available', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue(null);
      const result = await service.customAliasAvailable('alias', 1);
      expect(result).toEqual({ isAvailable: true });
    });

    it('should return false if alias is already used', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue({ id: 1 });
      const result = await service.customAliasAvailable('alias', 1);
      expect(result).toEqual({ isAvailable: false });
    });
  });

  describe('getAllLinks', () => {
    it('should return all links for a user', async () => {
      const mockLinks = [{ id: 1, shortCode: 'slug' }];
      prisma.shortMapping.findMany.mockResolvedValue(mockLinks);

      const result = await service.getAllLinks(1);
      expect(result).toEqual(mockLinks);
    });
  });

  describe('update', () => {
    it('should return LinkNotFoundResponse if link does not exist', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue(null);
      const result = await service.update('slug', 1, {} as any);
      expect(result).toEqual(LinkNotFoundResponse);
    });

    it('should update and return link response if found', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue({ id: 1 });
      const now = new Date();
      const updatedLink = {
        id: 1,
        shortCode: 'slug',
        redirectUrl: 'http://new.com',
        expiration: null,
        maxVisits: null,
        visitCount: 0,
        createdAt: now,
        lastUsedAt: null,
        userId: 1,
      };
      prisma.shortMapping.update.mockResolvedValue(updatedLink);

      const result = await service.update('slug', 1, { redirectUrl: 'http://new.com' } as any);
      expect(result.data).toEqual({
        ...updatedLink,
        createdAt: now.toISOString(),
      });
    });
  });

  describe('delete', () => {
    it('should return LinkNotFoundResponse if link does not exist', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue(null);
      const result = await service.delete('slug', 1);
      expect(result).toEqual(LinkNotFoundResponse);
    });

    it('should delete and return success message if found', async () => {
      prisma.shortMapping.findFirst.mockResolvedValue({ id: 1 });
      prisma.shortMapping.delete.mockResolvedValue({});

      const result = await service.delete('slug', 1);
      expect(result).toEqual(sucessResponse({ message: 'Link deleted successfully' }));
    });
  });

  describe('create', () => {
    it('should create basic temporary link if guest', async () => {
      const now = new Date();
      const mockLink = {
        id: 1,
        shortCode: 'random-slug',
        redirectUrl: 'http://guest.com',
        expiration: now,
        maxVisits: null,
        visitCount: 0,
        createdAt: now,
        lastUsedAt: null,
        userId: null,
      };
      prisma.shortMapping.create.mockResolvedValue(mockLink);

      const result = await service.create({ redirectUrl: 'http://guest.com' } as any, null);
      expect(result.data).toEqual({
        ...mockLink,
        createdAt: now.toISOString(),
        expiration: now.toISOString(),
      });
    });

    it('should create persistent user link if authenticated', async () => {
      const now = new Date();
      const mockLink = {
        id: 1,
        shortCode: 'custom',
        redirectUrl: 'http://user.com',
        expiration: null,
        maxVisits: null,
        visitCount: 0,
        createdAt: now,
        lastUsedAt: null,
        userId: 42,
        passwordHash: null,
      };
      prisma.shortMapping.create.mockResolvedValue(mockLink);

      const result = await service.create({
        redirectUrl: 'http://user.com',
        customAlias: 'custom',
      } as any, 42);

      expect(result.data).toEqual({
        id: 1,
        shortCode: 'custom',
        redirectUrl: 'http://user.com',
        expiration: null,
        maxVisits: null,
        visitCount: 0,
        createdAt: now.toISOString(),
        lastUsedAt: null,
        userId: 42,
      });
    });
  });
});
