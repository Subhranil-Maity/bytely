import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { sucessResponse, errorResponse, UserNotFoundResponse, InvalidCredentialsResponse } from '../response.interceptor';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;

  beforeEach(async () => {
    const mockPrisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };
    const mockJwt = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('register', () => {
    it('should throw ConflictException if user already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, userName: 'existing' });

      await expect(
        service.register({ userName: 'existing', password: 'password123' })
      ).rejects.toThrow(ConflictException);
    });

    it('should hash password, create user, and return successResponse on valid registration', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pass');
      const createdAt = new Date();
      prisma.user.create.mockResolvedValue({
        id: 1,
        userName: 'newuser',
        password: 'hashed_pass',
        createdAt,
      });

      const result = await service.register({ userName: 'newuser', password: 'password123' });

      expect(result).toEqual(sucessResponse({
        id: 1,
        userName: 'newuser',
        createdAt: createdAt.toISOString(),
      }, 201));
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: { userName: 'newuser', password: 'hashed_pass' },
      });
    });
  });

  describe('validateUser', () => {
    it('should return UserNotFoundResponse if user does not exist in DB', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.validateUser('notfound', 'pass');
      expect(result).toEqual(UserNotFoundResponse);
    });

    it('should return InvalidCredentialsResponse if password does not match', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, userName: 'user', password: 'hashed_pass' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser('user', 'wrongpass');
      expect(result).toEqual(InvalidCredentialsResponse);
      expect(bcrypt.compare).toHaveBeenCalledWith('wrongpass', 'hashed_pass');
    });

    it('should return successResponse with user without password on valid credentials', async () => {
      const createdAt = new Date();
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        userName: 'user',
        password: 'hashed_pass',
        createdAt,
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('user', 'correctpass');
      expect(result).toEqual(sucessResponse({
        id: 1,
        userName: 'user',
        createdAt,
      }));
    });
  });

  describe('login', () => {
    it('should return error response if validateUser returns an error', async () => {
      jest.spyOn(service, 'validateUser').mockResolvedValue(UserNotFoundResponse);

      const result = await service.login({ userName: 'user', password: 'password' });
      expect(result).toEqual(errorResponse(UserNotFoundResponse.error!, UserNotFoundResponse.status));
    });

    it('should sign JWT and return successResponse on successful login', async () => {
      const createdAt = new Date();
      jest.spyOn(service, 'validateUser').mockResolvedValue(sucessResponse({
        id: 42,
        userName: 'user',
        createdAt,
      }));
      jwtService.signAsync.mockResolvedValue('jwt_token');

      const result = await service.login({ userName: 'user', password: 'password' });
      expect(result).toEqual(sucessResponse({
        access_token: 'jwt_token',
        userid: 42,
      }, 200));
      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { userName: 'user', id: 42 },
        expect.any(Object)
      );
    });
  });
});
