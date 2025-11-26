import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { WeatherLog, WeatherLogSchema } from '../schemas/weather-log.schema';


@Module({
imports: [
HttpModule,
MongooseModule.forFeature([{ name: WeatherLog.name, schema: WeatherLogSchema }]),
],
controllers: [WeatherController],
providers: [WeatherService],
})
export class WeatherModule {}