import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ResponseInterceptor } from '@common/interceptors/response.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Request, Response, NextFunction } from 'express';
import { ValidationPipe } from '@nestjs/common';
import { useContainer } from 'class-validator';
import * as bodyParser from 'body-parser';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.use(bodyParser.json({ limit: '1gb' }));
  app.use(bodyParser.urlencoded({ limit: '1gb', extended: true }));
  const httpAdapter = app.getHttpAdapter();
  const configService = app.get(ConfigService);
  httpAdapter.get('/health', (_req: Request, res: Response) => res.sendStatus(200));

  app.useGlobalInterceptors(new ResponseInterceptor(configService));

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  const swaggerUser = configService.get<string>('SWAGGER_USER');
  const swaggerPass = configService.get<string>('SWAGGER_PASS');
  const environment = configService.get<string>('NODE_ENV');

  const config = new DocumentBuilder()
    .setTitle('Huska revit add-in API')
    .setDescription('API documentation for Huska revit add-in')
    .setVersion('1.0')
    .addTag('hauska')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  if (environment !== 'production') {
    app.use('/api/docs', (req: Request, res: Response, next: NextFunction) => {
      const auth = {
        login: swaggerUser,
        password: swaggerPass,
      };

      const b64auth = (req.headers.authorization || '').split(' ')[1] || '';
      const [login, password] = Buffer.from(b64auth, 'base64').toString().split(':');

      if (login === auth.login && password === auth.password) {
        return next();
      }

      res.set('WWW-Authenticate', 'Basic realm="Swagger Docs"');
      return res.status(401).send('Authentication required');
    });
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(configService.get<number>('PORT') ?? 3000);
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
