.PHONY: up down restart logs init seed test clean

up:
	docker compose up -d --build

down:
	docker compose down -v

restart:
	docker compose restart

logs:
	docker compose logs -f app

init:
	docker compose exec app npx prisma migrate deploy
	docker compose exec app npx prisma db seed

migrate:
	docker compose exec app npx prisma migrate deploy

seed:
	docker compose exec app npx prisma db seed

test:
	docker compose exec -T app npx vitest run --config ./vitest.config.e2e.ts

clean-host:
	rm -rf node_modules dist .prisma
