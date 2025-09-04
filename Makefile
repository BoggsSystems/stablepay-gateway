.PHONY: dev-up dev-down api-watch workers-watch web-dev codegen

dev-up:
	cd infra/docker && docker compose -f docker-compose.dev.yml up -d

dev-down:
	cd infra/docker && docker compose -f docker-compose.dev.yml down -v

api-watch:
	dotnet watch --project services/Gateway.Api

workers-watch:
	dotnet watch --project services/Gateway.Workers

web-dev:
	pnpm -r --filter "./apps/*" dev

codegen:
	pnpm --filter packages/api-client run generate