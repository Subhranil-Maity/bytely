import { Module } from '@nestjs/common';
import { ShortenService } from './shorten.service';
import { ShortenController } from './shorten.controller';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { JwtStrategy } from 'src/auth/strategies/jwt.strategy';
import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Module responsible for URL shortening functionalities.
 */
@Module({
  providers: [ShortenService, JwtStrategy, PrismaService],
  controllers: [ShortenController]
})
export class ShortenModule {}
