import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { sucessResponse } from '../response.interceptor';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn(),
      login: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService) as any;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register with registerDto', async () => {
      const dto: RegisterDto = { userName: 'testuser', password: 'password123' };
      const response = sucessResponse({ id: 1, userName: 'testuser', createdAt: new Date() }, 201);
      authService.register.mockResolvedValue(response);

      const result = await controller.register(dto);
      expect(result).toEqual(response);
      expect(authService.register).toHaveBeenCalledWith(dto);
    });
  });

  describe('login', () => {
    it('should call authService.login with loginDto', async () => {
      const dto: LoginDto = { userName: 'testuser', password: 'password123' };
      const response = sucessResponse({ access_token: 'token', userid: 1 });
      authService.login.mockResolvedValue(response);

      const result = await controller.login(dto);
      expect(result).toEqual(response);
      expect(authService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('whoami', () => {
    it('should return the user object passed in', () => {
      const user = { id: 1, userName: 'testuser' };
      const result = controller.whoami(user);
      expect(result).toEqual(user);
    });
  });
});
