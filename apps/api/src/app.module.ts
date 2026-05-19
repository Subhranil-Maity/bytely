import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ShortenModule } from './shorten/shorten.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [AuthModule, PrismaModule, ShortenModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
