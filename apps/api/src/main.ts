import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ZodValidationPipe, cleanupOpenApiDoc } from 'nestjs-zod';
import * as fs from 'fs';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ResponseInterceptor } from './response.interceptor';
import { LoggerMiddleware } from './logger.middleware';
import { Logger } from '@nestjs/common';

const logger = new Logger('Bootstrap');
let isAllRight = true
if (!process.env.DATABASE_URL) {
  logger.error('DATABASE_URL is not defined');
  isAllRight = false
}
if (!process.env.JWT_SECRET) {
  logger.error('JWT_SECRET is not defined');
  isAllRight = false
}
if (!process.env.JWT_EXPIRATION) {
  logger.error('JWT_EXPIRATION is not defined');
  isAllRight = false
}
if (!process.env.PORT) {
  logger.error('PORT is not defined');
  isAllRight = false
}
if (!process.env.FRONTEND_URL) {
  logger.error('FRONTEND_URL is not defined');
  isAllRight = false
}

if (!isAllRight) {
  process.exit(1);
}


/**
 * Bootstraps and starts the NestJS application.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  const config = new DocumentBuilder()
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  const cleanDocument = cleanupOpenApiDoc(document);

  fs.writeFileSync(
    '../docs/public/swagger.json',
    JSON.stringify(cleanDocument, null, 2),
  );
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalInterceptors(new ResponseInterceptor());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
