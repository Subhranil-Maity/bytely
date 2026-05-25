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
export function isSuccess<T>(result: ApiReturnData<T>): boolean {
  return result.error === undefined;
}

export type ApiReturnDataPromise<T> = Promise<ApiReturnData<T>>;

export function errorResponse<T>(error: string, status: number): ApiReturnData<T> {
  return {
    error: error,
    status: status
  };
}
export function sucessResponse<T>(data: T, status: number = 200): ApiReturnData<T> {
  return {
    data: data,
    status: status
  };
}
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

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<ApiReturnData<T> | T> {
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