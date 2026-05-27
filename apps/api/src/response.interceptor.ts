import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { frontendBaseUrl } from './app.service';

export type ApiReturnData<T> = {
  data?: T;
  status: number;
  error?: string;
  redirect?: string;
};
/**
 * Checks if the API response is successful (does not contain an error).
 * @param result - The response data to verify.
 * @returns True if successful, false otherwise.
 */
export function isSuccess<T>(result: ApiReturnData<T>): boolean {
  return result.error === undefined;
}

export type ApiReturnDataPromise<T> = Promise<ApiReturnData<T>>;

/**
 * Creates an error response object.
 * @param error - The error message.
 * @param status - The HTTP status code.
 * @returns The formatted API response structure.
 */
export function errorResponse<T>(error: string, status: number): ApiReturnData<T> {
  return {
    error: error,
    status: status
  };
}

/**
 * Creates a successful response object.
 * @param data - The payload data.
 * @param status - The HTTP status code (defaults to 200).
 * @returns The formatted API response structure.
 */
export function sucessResponse<T>(data: T, status: number = 200): ApiReturnData<T> {
  return {
    data: data,
    status: status
  };
}

/**
 * Creates a redirect response object.
 * @param redirect - The URL to redirect to.
 * @param status - The HTTP status code (defaults to 302).
 * @returns The formatted API response structure.
 */
export function redirectResponse<T>(redirect: string, status: number = 302): ApiReturnData<T> {
  return {
    redirect: redirect,
    status: status
  };
}
export const UserNotFoundResponse: ApiReturnData<any> = errorResponse('User not found', 404);
export const UserAlreadyExistsResponse: ApiReturnData<any> = errorResponse('User already exists', 409);
export const InvalidCredentialsResponse: ApiReturnData<any> = errorResponse('Invalid username or password', 401);
export const LinkNotFoundResponse: ApiReturnData<any> = errorResponse('Link not found', 404);
export const LinkExpiredResponse: ApiReturnData<any> = errorResponse('Link expired', 410);
export const PasswordProtectedLinkResponse: ApiReturnData<any> = errorResponse('Password protected links are not implemented yet', 501);

/**
 * Interceptor that intercepts outgoing HTTP responses.
 * Processes custom redirect responses, custom status codes, handles standard error shapes,
 * and unwraps standard success payloads.
 */
@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<ApiReturnData<T> | T> {
  /**
   * Intercepts the response lifecycle to transform the output based on response headers, status, or redirect instructions.
   * @param context - The execution context of the request.
   * @param next - The call handler to proceed.
   * @returns An observable mapping the modified response body.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {
    const response = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map((result: any) => {
        if (
          !result ||
          (
            result.status === undefined &&
            result.data === undefined &&
            result.error === undefined &&
            result.redirect === undefined
          )
        ) {
          return result;
        }

        // Redirect support — return the shape NestJS @Redirect() expects;
        // RouterResponseController will perform the actual redirect once.
        if (result.redirect) {
          response.redirect(result.status || 302, result.redirect);
          return;
        }

        // Custom status support
        if (result.status) {
          response.status(result.status);
        }

        // Error response
        if (result.error) {
          if (result.error == LinkExpiredResponse.error && result.status == LinkExpiredResponse.status) {
            response.redirect(302, frontendBaseUrl + '/expired');
            return redirectResponse(frontendBaseUrl + '/expired');
          }
          return {
            error: result.error,
            status: result.status
          };
        }

        // Standard wrapped response
        return result.data;
      }),
    );
  }
}