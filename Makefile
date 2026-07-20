.PHONY: up down build logs migrate seed shell-backend shell-db smoke

up:
	docker compose up -d --build

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f backend frontend

migrate:
	docker compose exec backend alembic upgrade head

seed:
	docker compose exec backend python -m scripts.seed_db

shell-backend:
	docker compose exec backend bash

shell-db:
	docker compose exec postgres psql -U $${POSTGRES_USER:-vulnhat} -d $${POSTGRES_DB:-vulnhat_labs}

smoke:
	bash scripts/smoke_test.sh
