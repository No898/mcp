.PHONY: init up down build logs clean install

install:
	docker run --rm -v "$(CURDIR)":/app -w /app node:20-alpine npm install

init: install
	@test -f .env || cp .env.example .env
	@echo "Edit .env with your Freelo credentials, then run: make up"
	docker compose build

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

clean:
	docker compose down --rmi local
