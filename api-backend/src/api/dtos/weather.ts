import { IsString, IsNumber, IsDate, IsOptional } from 'class-validator';

export class CreateWeatherLogDto {
  @IsString()
  city: string;

  @IsDate()
  timestamp: Date;

  @IsNumber()
  temperature: number;

  @IsNumber()
  humidity: number;

  @IsNumber()
  wind_speed: number;

  @IsString()
  condition: string;

  @IsNumber()
  @IsOptional()
  rain_probability?: number;
}
