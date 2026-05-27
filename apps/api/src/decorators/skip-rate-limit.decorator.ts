import { SetMetadata } from '@nestjs/common';

export const SKIP_RATE_LIMIT =
    'skip_rate_limit';

/**
 * Decorator to bypass rate limiting checks for specific routes or controllers.
 */
export const SkipRateLimit = () =>
    SetMetadata(SKIP_RATE_LIMIT, true);