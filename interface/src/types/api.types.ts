export interface WeatherLog {
  _id: string;
  city: string;
  temperature?: number;
  humidity?: number;
  wind_speed?: number;
  condition?: string;
  timestamp?: string;
  updatedAt?: string;
}


export interface WeatherTableProps {
  logs: WeatherLog[];
}