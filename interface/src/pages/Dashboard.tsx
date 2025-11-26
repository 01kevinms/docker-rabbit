import { useEffect, useState } from "react";
import type { WeatherLog } from "../types/api.types";
import { getWeatherLogs } from "../services/api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/card";
import { WeatherTable } from "../components/WeatherTable";

export function Dashboard() {
  const [logs, setLogs] = useState<WeatherLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<WeatherLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");

  useEffect(() => {
   getWeatherLogs(city).then(data => {
      setLogs(data);
      setFilteredLogs(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!city) {
      setFilteredLogs(logs);
    } else {
      setFilteredLogs(
        logs.filter(log =>
          log.city?.toLowerCase().includes(city.toLowerCase())
        )
      );
    }
  }, [city, logs]);

  if (loading) return <p>Carregando dados...</p>;

  // Garante que nunca quebra mesmo se estiver vazio
  const latest = filteredLogs[filteredLogs.length - 1] || logs[logs.length - 1];

  if (!latest) return <p>Nenhum dado encontrado.</p>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dashboard de Clima</h1>

      {/* Input de busca por cidade */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Buscar por cidade..."
          className="border p-2 rounded w-full max-w-sm"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <Card>
          <CardHeader><CardTitle>Temperatura</CardTitle></CardHeader>
          <CardContent>
            {latest.temperature ? `${latest.temperature}°C` : "--"}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Umidade</CardTitle></CardHeader>
          <CardContent>
            {latest.humidity ? `${latest.humidity}%` : "--"}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Velocidade do Vento</CardTitle></CardHeader>
          <CardContent>
            {latest.wind_speed ? `${latest.wind_speed} m/s` : "Sem dados"}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Condição</CardTitle></CardHeader>
          <CardContent>
            {latest.condition ? latest.condition : "Sem dados"}
          </CardContent>
        </Card>

      </div>

      <WeatherTable logs={filteredLogs} />
    </div>
  );
}
