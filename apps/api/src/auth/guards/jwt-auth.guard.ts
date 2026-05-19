import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

/**
 * Guard that enforces JWT authentication on routes.
 * Blocks access if a valid JWT is not provided.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }