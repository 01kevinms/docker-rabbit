FROM golang:1.22-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o worker

FROM alpine

WORKDIR /app
COPY --from=builder /app/worker .

CMD ["./worker"]
