import { Injectable, OnModuleInit } from '@nestjs/common';
import * as amqp from 'amqplib';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherConsumer implements OnModuleInit {
  private readonly queueName = 'weather_data';
  private readonly rabbitHost = process.env.RABBITMQ_HOST || 'rabbitmq';

  constructor(private readonly httpService: HttpService) {}

  async onModuleInit() {
    console.log(`🔄 Iniciando consumidor da fila...`);

    const connection = await this.connectWithRetry();
    const channel = await connection.createChannel();

    await channel.assertQueue(this.queueName, { durable: true });

    console.log(`👂 Ouvindo fila: ${this.queueName}`);

    channel.consume(this.queueName, async msg => {
      try {
        if (!msg) return;

        const content = JSON.parse(msg.content.toString());
        console.log('📥 Mensagem recebida:', content);

        // 1️⃣ Consulta na API OpenWeather
        const weather = await this.fetchWeather(content.city);

        console.log('🌡 Dados recebidos da API:', weather);

        // 2️⃣ Envia para o endpoint REST do próprio sistema
        await this.sendToApi(weather);

        // Marca como processada
        channel.ack(msg);
      } catch (e) {
        console.error('❌ Erro processando:', e);
        channel.nack(msg);
      }
    });
  }

  private async connectWithRetry() {
    while (true) {
      try {
        console.log(`Tentando conectar ao RabbitMQ (${this.rabbitHost})...`);
        return await amqp.connect(`amqp://${this.rabbitHost}`);
      } catch (e) {
        console.log('🐇 RabbitMQ fora do ar, tentando novamente em 3s...');
        await new Promise(res => setTimeout(res, 3000));
      }
    }
  }

  private buildUrl(city: string) {
    const encodedCity = encodeURIComponent(city);
    const apiKey = process.env.WEATHER_API_KEY;

    return `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&lang=pt_br&units=metric`;
  }

  async fetchWeather(city: string) {
    const url = this.buildUrl(city);

    const response = await firstValueFrom(
      this.httpService.get(url)
    );

    return {
      city: response.data.name,
      temperature: response.data.main.temp,
      description: response.data.weather[0].description,
      min: response.data.main.temp_min,
      max: response.data.main.temp_max,
      timestamp: new Date(),
    };
  }

  // Envia para o NestJS (ex: POST /weather/logs)
  async sendToApi(data: any) {
    const url = `http://api-backend:3000/weather/logs`;

    await firstValueFrom(
      this.httpService.post(url, data)
    );

    console.log('📤 Registro enviado para API com sucesso!');
  }
}
