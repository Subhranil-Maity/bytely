import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * Middleware for logging HTTP requests.
 * Records the HTTP method, request path, status code, duration, and IP address.
 */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggerMiddleware.name);

  /**
   * Processes the incoming request, attaches a listener to the response finish event,
   * and logs the request metrics with color-coded status codes.
   * @param req - The HTTP request object.
   * @param res - The HTTP response object.
   * @param next - The next function in the middleware chain.
   */
  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    // const userAgent = req.headers['user-agent'];
    res.on('finish', () => {
      const duration = Date.now() - start;
      const { method, originalUrl, ip } = req;
      const { statusCode } = res;

      let color = '\x1b[32m'; // Green
      if (statusCode >= 500) {
        color = '\x1b[31m'; // Red
      } else if (statusCode >= 400) {
        color = '\x1b[33m'; // Yellow
      } else if (statusCode >= 300) {
        color = '\x1b[36m'; // Cyan
      }
      const reset = '\x1b[0m';

      this.logger.log(
        `${method} ${originalUrl} ${color}${statusCode}${reset} - ${duration}ms - ${ip}`,
      );
    });

    next();
  }
}