// src/app.module.ts
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';
import { MongooseModule } from '@nestjs/mongoose';
// import { RabbitMQModule } from './api/rabbit/rabbitmq.module';
import { ConfigModule } from '@nestjs/config';
import { WeatherModule } from './api/weather/weather.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.DATABASE_URL!),
    AuthModule,
    WeatherModule,
    // RabbitMQModule,
  ],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
