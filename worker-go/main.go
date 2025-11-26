package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"time"

	"github.com/streadway/amqp"
)

type QueueMessage struct {
	City string `json:"city"`
}

func main() {
	rabbitHost := os.Getenv("RABBITMQ_HOST")
	if rabbitHost == "" {
		rabbitHost = "rabbitmq"
	}

	rabbitUser := os.Getenv("RABBITMQ_USER")
	if rabbitUser == "" {
		rabbitUser = "guest"
	}

	rabbitPass := os.Getenv("RABBITMQ_PASS")
	if rabbitPass == "" {
		rabbitPass = "guest"
	}

	for {
		if err := run(rabbitHost, rabbitUser, rabbitPass); err != nil {
			fmt.Println("❌ Worker error:", err)
			fmt.Println("↻ Retrying in 3s...")
			time.Sleep(3 * time.Second)
			continue
		}
		break
	}
}

func run(host, user, pass string) error {

	//----------------------------------------------
	// Conexão com RabbitMQ
	//----------------------------------------------
	amqpURL := fmt.Sprintf("amqp://%s:%s@%s:5672/", user, pass, host)

	fmt.Println("🔗 Conectando ao RabbitMQ em:", amqpURL)

	conn, err := amqp.Dial(amqpURL)
	if err != nil {
		return err
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		return err
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		"weather_data",
		true,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		return err
	}

	msgs, err := ch.Consume(q.Name, "", true, false, false, false, nil)
	if err != nil {
		return err
	}

	fmt.Println("🚀 Worker GO ouvindo fila:", q.Name)

	//----------------------------------------------
	// Loop principal das mensagens
	//----------------------------------------------
	for msg := range msgs {

		var qm QueueMessage
		if err := json.Unmarshal(msg.Body, &qm); err != nil {
			fmt.Println("❌ JSON inválido recebido:", err)
			continue
		}

		fmt.Println("📥 Mensagem recebida:", qm.City)

		wd, err := fetchWeather(qm.City)
		if err != nil {
			fmt.Println("❌ Erro fetchWeather:", err)
			continue
		}

		if err := sendToNest(wd); err != nil {
			fmt.Println("❌ Erro sendToNest:", err)
			continue
		}

		fmt.Println("✔ Registro enviado para Nest!")
	}

	return nil
}

func sendToNest(payload map[string]interface{}) error {

	jsonPayload, _ := json.Marshal(payload)

	apiUrl := os.Getenv("API_BACKEND_URL")
	if apiUrl == "" {
		apiUrl = "http://api-backend:3000"
	}

	resp, err := http.Post(apiUrl+"/weather/logs", "application/json", bytes.NewBuffer(jsonPayload))
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		b, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("❌ Erro do backend Nest: %s", string(b))
	}

	return nil
}

//
// ============================================================================
// fetchWeather
// ============================================================================
func fetchWeather(city string) (map[string]interface{}, error) {

	apiKey := os.Getenv("WEATHER_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("faltando variável de ambiente WEATHER_API_KEY")
	}

	url := fmt.Sprintf(
		"https://api.openweathermap.org/data/2.5/weather?q=%s&appid=%s&units=metric",
		city, apiKey,
	)

	resp, err := http.Get(url)
	if err != nil {
		return nil, fmt.Errorf("erro ao chamar OpenWeather: %w", err)
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)

	if resp.StatusCode >= 400 {
		return nil, fmt.Errorf("API OpenWeather retornou erro [%d]: %s", resp.StatusCode, string(body))
	}

	var data map[string]interface{}
	if err := json.Unmarshal(body, &data); err != nil {
		return nil, fmt.Errorf("erro ao parse JSON: %w", err)
	}

	mainData, ok := data["main"].(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("JSON inesperado: %v", data)
	}

	return map[string]interface{}{
		"city":        city,
		"temperature": mainData["temp"],
		"humidity":    mainData["humidity"],
		"updatedAt":   time.Now().Format(time.RFC3339),
	}, nil
}
