import type { WeatherTableProps } from "../types/api.types";



export function WeatherTable({ logs }: WeatherTableProps) {
  return (
    <table className="w-full border border-gray-200 mt-4">
      <thead className="bg-gray-100">
        <tr>
          <th className="p-2 border">Temperatura</th>
          <th className="p-2 border">Umidade</th>
          <th className="p-2 border">Condição</th>
          <th className="p-2 border">Horário</th>
        </tr>
      </thead>
      <tbody>
        {logs.map(log => (
          <tr key={log.id} className="even:bg-gray-50">
            <td className="p-2 border">{log.temperature}°C</td>
            <td className="p-2 border">{log.humidity}%</td>
            <td className="p-2 border">{log.condition}</td>
            <td className="p-2 border">{new Date(log.timestamp).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
