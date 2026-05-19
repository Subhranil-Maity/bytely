import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

/**
 * Guard that allows optional JWT authentication on routes.
 * If a valid JWT is provided, the user object is attached to the request.
 * If not, the request continues without throwing an error (user will be null).
 */
@Injectable()
export class OptionalJwtAuthGuard
    extends AuthGuard('jwt') {

    /**
     * Overrides the default behavior to avoid throwing exceptions on missing or invalid tokens.
     * @param err - Potential error from passport.
     * @param user - The decoded user payload, if available.
     * @returns The user object, or null if no user is authenticated.
     */
    handleRequest(err, user) {
        return user ?? null;
    }
}