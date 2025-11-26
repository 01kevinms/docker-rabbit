import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';


@Controller('weather')
export class WeatherController {
constructor(private readonly weatherService: WeatherService) {}


@Post('queue')
async enqueue(@Body() body: { city: string }) {
// opcional: endpoint que publica na fila - caso queira usar Nest como publisher
return { message: 'use worker to produce or implement publisher' };
}


@Post('logs')
async saveLog(@Body() body: any) {
return this.weatherService.saveWeatherLog(body);
}


@Get('logs')
async getLogs(@Query('city') city?: string) {
return this.weatherService.getWeatherLogs(city);
}
}