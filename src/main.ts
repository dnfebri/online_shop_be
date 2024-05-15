import {
  ClassSerializerInterceptor,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { useContainer } from 'class-validator';
import { AppModule } from './app/app.module';
import validationOptions from './shared/utils/validation-options';
import { AllConfigType } from './shared/config/config.type';
import helmet from 'helmet';
import { NestExpressApplication } from '@nestjs/platform-express';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { BackofficeModules } from './app-backoffice/module';
import { StoreModules } from './app-store/module';
import { AuthFacebookModule } from './auth-socials/auth-facebook/auth-facebook.module';
import { AuthAppleModule } from './auth-socials/auth-apple/auth-apple.module';
import { AuthGoogleModule } from './auth-socials/auth-google/auth-google.module';
import * as basicAuth from 'express-basic-auth';
import { AuthUserModule } from './auth/auth-user.module';
import { BackLinkModules } from './app-backlink/module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    cors: true,
  });
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  const configService = app.get(ConfigService<AllConfigType>);
  app.useGlobalFilters(new HttpExceptionFilter());

  app.enableShutdownHooks();
  app.setGlobalPrefix(
    configService.getOrThrow('app.apiPrefix', { infer: true }),
    {
      exclude: ['/'],
    },
  );
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.useGlobalPipes(new ValidationPipe(validationOptions));
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  // Use helmet
  app.use(helmet.hidePoweredBy());
  app.use(
    helmet({
      xPoweredBy: false,
    }),
  );

  // Swagger AUth
  if (process.env.NODE_ENV !== 'development') {
    // app.enableCors({
    //   origin: [
    //     configService.getOrThrow('app.frontendDomain', { infer: true }),
    //     'https://bbmhemat.co.id/',
    //     'https://bbiz.co.id/',
    //     'https://admin.magnercare.com',
    //     'https://magnercare.vercel.app',
    //     'https://admin-magnercare.vercel.app',
    //   ],
    // });
    app.use(
      ['/docs'],
      basicAuth({
        challenge: true,
        realm: 'Swagger',
        users: {
          admin: String(process.env.SWAGGER_SECRET),
        },
      }),
    );
  }

  // Store Swagger
  SwaggerModule.setup(
    'docs/store',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('API')
        .setDescription('API docs')
        .setVersion('1.0')
        .addBearerAuth()
        .build(),
      {
        include: [
          AuthUserModule,
          AuthFacebookModule,
          AuthAppleModule,
          AuthGoogleModule,
          ...StoreModules,
        ],
      },
    ),
    {
      swaggerOptions: {
        persistAuthorization: true,
      },
    },
  );

  // Backoffice Swagger
  SwaggerModule.setup(
    'docs/backoffice',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('API Backoffce')
        .setDescription('API Backoffce docs')
        .setVersion('1.0')
        .addBearerAuth()
        .build(),
      {
        include: BackofficeModules,
      },
    ),
    {
      swaggerOptions: {
        persistAuthorization: true,
      },
    },
  );

  // Backlink Swagger
  SwaggerModule.setup(
    'docs/backlink',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('API Backoffce')
        .setDescription('API Backoffce docs')
        .setVersion('1.0')
        .addBearerAuth()
        .build(),
      {
        include: BackLinkModules,
      },
    ),
    {
      swaggerOptions: {
        persistAuthorization: true,
      },
    },
  );

  await app.listen(configService.getOrThrow('app.port', { infer: true }));
}
void bootstrap();
