import { Injectable } from "@nestjs/common";
import { AuthService } from "../auth.service";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy } from "passport-local";

/**
 * Passport strategy for local (username and password) authentication.
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super();
  }

  /**
   * Validates a user's credentials against the database.
   * @param username - The username provided.
   * @param password - The password provided.
   * @returns The validated user object.
   */
  async validate(username: string, password: string) {
    return this.authService.validateUser(
      username,
      password
    );
  }
}