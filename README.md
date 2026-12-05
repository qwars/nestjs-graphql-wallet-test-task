# Milicenta Wallet — тестовое задание

Backend-разработчик (NestJS, PostgreSQL, Kubernetes).
Проект: Charitable Foundation Milicenta.

GraphQL API для управления кошельком: пополнение, списание, переводы.
Поддержка транзакций, защиты от повторных запросов и нескольких реплик.

## Стек

### Backend
- TypeScript + NestJS
- GraphQL (Apollo)
- Prisma + PostgreSQL
- Docker / Docker Compose

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Apollo Client

## Запуск

```bash
git clone git@github.com:qwars/nestjs-graphql-wallet-test-task.git
cd nestjs-graphql-wallet-test-task

make up      # собирает образы, поднимает БД, бэкенд и веб-интерфейс
make init    # применяет миграции и сеет данные (Alice, Bob, Charlie)
```

## Что доступно

- Веб-интерфейс: http://localhost:8080
- Swagger: http://localhost:3010/api/docs
- GraphQL: http://localhost:3010/graphql
- Health: http://localhost:3010/health

## Команды

- `make up` — собрать и запустить (2 реплики)
- `make down` — остановить и удалить всё
- `make init` — миграции + сид (один раз)
- `make migrate` — только миграции
- `make seed` — только сид
- `make test` — прогнать E2E-тесты
- `make logs` — логи приложения

## Результаты запроса

```graphql
query {
  user(input: { name: "Alice" }) {
    name
    accounts {
      currency
      balance
      available
      transactions {
        edges {
          amount
          createdAt
        }
      }
    }
    monthlyStats {
      month
      income
      expense
      count
    }
  }
}
```

### Alice (USD)

```json
{
  "data": {
    "user": {
      "name": "Alice",
      "accounts": [
        {
          "currency": "USD",
          "balance": 5500,
          "available": 5500,
          "transactions": {
            "edges": [
              { "amount": -1500, "createdAt": "2026-12-05T20:02:33.702Z" },
              { "amount": 2000, "createdAt": "2026-12-05T20:02:33.702Z" },
              { "amount": 5000, "createdAt": "2026-11-15T00:00:00.000Z" }
            ]
          }
        }
      ],
      "monthlyStats": [
        { "month": "2026-12", "income": 2000, "expense": 1500, "count": 2 },
        { "month": "2026-11", "income": 5000, "expense": 0, "count": 1 }
      ]
    }
  }
}
```

### Bob (USD)

```json
{
  "data": {
    "user": {
      "name": "Bob",
      "accounts": [
        {
          "currency": "USD",
          "balance": 8000,
          "available": 8000,
          "transactions": {
            "edges": [
              { "amount": -2000, "createdAt": "2026-12-05T20:02:33.702Z" },
              { "amount": 10000, "createdAt": "2026-11-15T00:00:00.000Z" }
            ]
          }
        }
      ],
      "monthlyStats": [
        { "month": "2026-12", "income": 0, "expense": 2000, "count": 1 },
        { "month": "2026-11", "income": 10000, "expense": 0, "count": 1 }
      ]
    }
  }
}
```

### Charlie (EUR)

```json
{
  "data": {
    "user": {
      "name": "Charlie",
      "accounts": [
        {
          "currency": "EUR",
          "balance": 0,
          "available": 0,
          "transactions": { "edges": [] }
        }
      ],
      "monthlyStats": []
    }
  }
}
```
