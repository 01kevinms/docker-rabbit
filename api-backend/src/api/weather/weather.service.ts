import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherLog, WeatherLogDocument } from '../schemas/weather-log.schema';


@Injectable()
export class WeatherService {
constructor(
@InjectModel(WeatherLog.name)
private weatherModel: Model<WeatherLogDocument>,
) {}


async saveWeatherLog(data: Partial<WeatherLog>) {
const created = new this.weatherModel(data);
return created.save();
}


async getWeatherLogs(city?: string) {
const filter = city ? { city: new RegExp(city, 'i') } : {};
return this.weatherModel.find(filter).exec();
}
}