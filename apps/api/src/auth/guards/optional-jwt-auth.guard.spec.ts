import { OptionalJwtAuthGuard } from './optional-jwt-auth.guard';

describe('OptionalJwtAuthGuard', () => {
  let guard: OptionalJwtAuthGuard;

  beforeEach(() => {
    guard = new OptionalJwtAuthGuard();
  });

  it('should return user when user is authenticated', () => {
    const user = { id: 1, userName: 'testuser' };
    expect(guard.handleRequest(null, user)).toBe(user);
  });

  it('should return null when user is not authenticated or error occurs', () => {
    expect(guard.handleRequest(new Error(), null)).toBeNull();
    expect(guard.handleRequest(null, null)).toBeNull();
  });
});
