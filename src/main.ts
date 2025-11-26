import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      transform: true,
    }),
  );
  const allowedOrigins = [
    'http://localhost:4000', // desarrollo local
    'https://mercado-lite-web-production.up.railway.app', // frontend desplegado en Railway
  ];

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed by CORS'));
      }
    },
    credentials: true,
  });

  await app.listen(3000);
  console.log(`Aplicación corriendo en: http://localhost:3000`);
}

bootstrap();
