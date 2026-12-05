import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Wallet API')
    .setDescription(
      'GraphQL API для управления кошельком. ' +
        'Поддерживает пополнение счёта, списание средств и переводы между счетами. ' +
        'Все финансовые операции идемпотентны — повторный запрос с тем же ключом не изменит баланс.',
    )
    .setVersion('1.0')
    .addTag('wallet', 'Операции с кошельком')
    .build();

  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config), {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'list',
    },
    customSiteTitle: 'Wallet API — Документация',
  });

  await app.listen(+(process.env.PORT ?? 3000));
}
bootstrap();
