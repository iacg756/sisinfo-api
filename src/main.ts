import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      transform: true,
    }),
  );
  app.enableCors();

  await app.listen(3000);
  console.log(`Aplicación corriendo en: http://localhost:3000`);
}

bootstrap();
