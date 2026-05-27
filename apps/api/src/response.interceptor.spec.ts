import { ResponseInterceptor, sucessResponse, errorResponse, redirectResponse, LinkExpiredResponse } from './response.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';
import { frontendBaseUrl } from './app.service';

describe('ResponseInterceptor', () => {
  let interceptor: ResponseInterceptor<any>;
  let mockResponse: any;
  let mockContext: ExecutionContext;

  beforeEach(() => {
    interceptor = new ResponseInterceptor();
    mockResponse = {
      redirect: jest.fn(),
      status: jest.fn(),
    };
    mockContext = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
      }),
    } as unknown as ExecutionContext;
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should return result as-is if it does not have the custom API envelope', async () => {
    const rawData = { foo: 'bar' };
    const callHandler: CallHandler = {
      handle: () => of(rawData),
    };

    const observable = interceptor.intercept(mockContext, callHandler);
    const result = await observable.toPromise();

    expect(result).toEqual(rawData);
    expect(mockResponse.redirect).not.toHaveBeenCalled();
    expect(mockResponse.status).not.toHaveBeenCalled();
  });

  it('should call response.redirect and return undefined if redirect property is present', async () => {
    const redirectData = redirectResponse('https://example.com', 302);
    const callHandler: CallHandler = {
      handle: () => of(redirectData),
    };

    const observable = interceptor.intercept(mockContext, callHandler);
    const result = await observable.toPromise();

    expect(result).toBeUndefined();
    expect(mockResponse.redirect).toHaveBeenCalledWith(302, 'https://example.com');
  });

  it('should set custom status and return data on success response', async () => {
    const successData = sucessResponse({ id: 123 }, 201);
    const callHandler: CallHandler = {
      handle: () => of(successData),
    };

    const observable = interceptor.intercept(mockContext, callHandler);
    const result = await observable.toPromise();

    expect(result).toEqual({ id: 123 });
    expect(mockResponse.status).toHaveBeenCalledWith(201);
  });

  it('should redirect to expired page on LinkExpiredResponse error', async () => {
    const callHandler: CallHandler = {
      handle: () => of(LinkExpiredResponse),
    };

    const observable = interceptor.intercept(mockContext, callHandler);
    const result = await observable.toPromise();

    expect(result).toEqual(redirectResponse(frontendBaseUrl + '/expired'));
    expect(mockResponse.redirect).toHaveBeenCalledWith(302, frontendBaseUrl + '/expired');
  });

  it('should return error and status on generic error response', async () => {
    const genericError = errorResponse('Something went wrong', 400);
    const callHandler: CallHandler = {
      handle: () => of(genericError),
    };

    const observable = interceptor.intercept(mockContext, callHandler);
    const result = await observable.toPromise();

    expect(result).toEqual({
      error: 'Something went wrong',
      status: 400,
    });
    expect(mockResponse.status).toHaveBeenCalledWith(400);
  });
});
