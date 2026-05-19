import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Module that provides the Prisma database service globally.
 */
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}