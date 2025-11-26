const API_URL = "http://localhost:3000/weather";

export async function getWeatherLogs(city) {
  const url = city
    ? `${API_URL}/logs?city=${city}`
    : `${API_URL}/logs`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Erro ao buscar logs");
  }

  return res.json();
}

export async function fetchCity(city) {
  // Envia a cidade para ser processada pelo Worker via Nest
  const res = await fetch(`${API_URL}/queue`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ city }),
  });

  if (!res.ok) {
    throw new Error("Erro ao enviar cidade para fila");
  }

  return res.json();
}
