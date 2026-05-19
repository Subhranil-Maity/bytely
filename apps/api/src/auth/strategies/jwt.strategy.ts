import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

/**
 * Passport strategy for verifying JWTs in authentication.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy
) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey:  process.env.JWT_SECRET!,
    });
  }

  /**
   * Validates and returns the decoded payload from the JWT.
   * @param payload - The decoded JWT payload.
   * @returns The payload to be injected into the request object.
   */
  async validate(payload: any) {
    return payload;
  }
}