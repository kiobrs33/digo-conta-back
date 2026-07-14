import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { PurgeResponseInterceptor } from './common/interceptors/purge-response.interceptor';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { GlobalValidationPipe } from './common/pipes/validation.pipe';
import { DecimalInterceptor } from './common/interceptors/decimal.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // TODO: Shutdown hooks para graceful shutdown en prisma.service => beforeApplicationShutdown
  app.enableShutdownHooks();

  // TODO: Logger global
  app.useLogger(new Logger());

  // TODO: CORS - Cross-Origin Resource Sharing - Development only
  app.enableCors({
    origin: '*', // Permitir todas las solicitudes CORS
  });

  // TODO: Validation global pipe - DTO
  app.useGlobalPipes(GlobalValidationPipe);

  // TODO: Documentación con Swagger
  const configSwagger = new DocumentBuilder()
    .setTitle('API')
    .setDescription('Documentación de la API')
    .setVersion('1.0')
    .addBearerAuth() // 👈 Agrega JWT al swagger (opcional)
    .build();

  const document = SwaggerModule.createDocument(app, configSwagger);
  SwaggerModule.setup('docs', app, document, {
    // URL: /docs
    swaggerOptions: { persistAuthorization: true }, // 👈 guarda el JWT
  });

  // TODO: Global interceptors & filters
  app.useGlobalInterceptors(
    new PurgeResponseInterceptor(),
    new ResponseInterceptor(),
    new DecimalInterceptor(),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  // TODO: Configuración del puerto desde .env
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📘 Documentación Swagger: http://localhost:${port}/docs`);
}
bootstrap();
