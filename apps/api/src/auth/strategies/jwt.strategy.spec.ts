import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    strategy = new JwtStrategy();
  });

  it('should validate and return the payload', async () => {
    const payload = { id: 1, userName: 'testuser' };
    const result = await strategy.validate(payload);
    expect(result).toEqual(payload);
  });
});
