import { LoggerMiddleware } from './logger.middleware';
import { Request, Response, NextFunction } from 'express';
import { Logger } from '@nestjs/common';

describe('LoggerMiddleware', () => {
  let middleware: LoggerMiddleware;
  let mockLoggerLog: jest.SpyInstance;

  beforeEach(() => {
    middleware = new LoggerMiddleware();
    mockLoggerLog = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    mockLoggerLog.mockRestore();
  });

  it('should be defined', () => {
    expect(middleware).toBeDefined();
  });

  it('should call next() and attach finish listener', () => {
    const req = {
      method: 'GET',
      originalUrl: '/test',
      ip: '127.0.0.1',
    } as unknown as Request;

    const listeners: Record<string, () => void> = {};
    const res = {
      statusCode: 200,
      on: jest.fn().mockImplementation((event: string, callback: () => void) => {
        listeners[event] = callback;
      }),
    } as unknown as Response;

    const next: NextFunction = jest.fn();

    middleware.use(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));

    // Simulate finish event
    if (listeners['finish']) {
      listeners['finish']();
    }

    expect(mockLoggerLog).toHaveBeenCalledWith(
      expect.stringContaining('GET /test \x1b[32m200\x1b[0m')
    );
  });

  it('should log with correct colors for different status codes', () => {
    const req = {
      method: 'POST',
      originalUrl: '/submit',
      ip: '192.168.1.1',
    } as unknown as Request;

    const statusCodes = [
      { code: 500, color: '\x1b[31m' }, // Red
      { code: 400, color: '\x1b[33m' }, // Yellow
      { code: 301, color: '\x1b[36m' }, // Cyan
      { code: 201, color: '\x1b[32m' }, // Green
    ];

    statusCodes.forEach(({ code, color }) => {
      const listeners: Record<string, () => void> = {};
      const res = {
        statusCode: code,
        on: jest.fn().mockImplementation((event: string, callback: () => void) => {
          listeners[event] = callback;
        }),
      } as unknown as Response;

      const next: NextFunction = jest.fn();

      middleware.use(req, res, next);
      if (listeners['finish']) {
        listeners['finish']();
      }

      expect(mockLoggerLog).toHaveBeenCalledWith(
        expect.stringContaining(`POST /submit ${color}${code}\x1b[0m`)
      );
    });
  });
});
