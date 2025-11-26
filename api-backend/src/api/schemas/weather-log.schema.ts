import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherLogDocument = WeatherLog & Document;

@Schema()
export class WeatherLog {
  @Prop()
  city: string;

  @Prop()
  temperature: number;

  @Prop()
  description: string;

  @Prop()
  min: number;

  @Prop()
  max: number;

  @Prop({ default: Date.now })
  timestamp: Date;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);
