import { LocalStrategy } from './local.strategy';
import { AuthService } from '../auth.service';
import { sucessResponse, errorResponse } from '../../response.interceptor';

describe('LocalStrategy', () => {
  let strategy: LocalStrategy;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    const mockAuthService = {
      validateUser: jest.fn(),
    };
    strategy = new LocalStrategy(mockAuthService as any);
    authService = mockAuthService as any;
  });

  it('should return user data if credentials are valid', async () => {
    const mockUser = { id: 1, userName: 'testuser', createdAt: new Date() };
    authService.validateUser.mockResolvedValue(sucessResponse(mockUser));

    const result = await strategy.validate('testuser', 'password');
    expect(result).toEqual(mockUser);
    expect(authService.validateUser).toHaveBeenCalledWith('testuser', 'password');
  });

  it('should throw error if validation fails', async () => {
    const errorMsg = 'Invalid credentials';
    authService.validateUser.mockResolvedValue(errorResponse(errorMsg, 401));

    await expect(strategy.validate('testuser', 'wrongpassword')).rejects.toBe(errorMsg);
  });
});
