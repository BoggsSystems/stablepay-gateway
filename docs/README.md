# StablePay Gateway

A complete full-stack monorepo for cryptocurrency payment processing, built with React/Next.js frontends and a .NET 9 backend.

## What is StablePay Gateway?

StablePay Gateway is a comprehensive payment infrastructure that enables merchants to accept cryptocurrency payments (USDC/USDT) on Polygon network. It provides:

- **Hosted Checkout**: Secure payment pages with QR codes and real-time status
- **Merchant Dashboard**: Operations interface for managing payments and settlements  
- **Shopify Integration**: Embedded admin app and storefront widgets
- **Real-time Processing**: Blockchain listeners with confirmation tracking
- **Settlement System**: Automated treasury management with fiat conversion options

## Quick Start

### Prerequisites

- .NET 9 Preview SDK
- Node.js 20+ 
- pnpm 8+
- Docker & Docker Compose

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repo-url>
   cd stablepay-gateway
   pnpm install
   ```

2. **Set up environment:**
   ```bash
   cp infra/docker/.env.dev.example infra/docker/.env.dev
   # Edit .env.dev file as needed
   ```

3. **Start development environment:**
   ```bash
   make dev-up
   ```

4. **Optional - Run services outside Docker:**
   ```bash
   # Terminal 1: API
   make api-watch
   
   # Terminal 2: Frontend apps
   pnpm --filter apps/checkout dev
   pnpm --filter apps/merchant-dashboard dev
   ```

### Access Points

- **API**: [http://localhost:8080](http://localhost:8080)
  - Swagger UI: [http://localhost:8080/swagger](http://localhost:8080/swagger)
  - Health: [http://localhost:8080/health](http://localhost:8080/health)
  
- **Checkout**: [http://localhost:3010](http://localhost:3010)
  - Demo payment: [http://localhost:3010/pay/demo](http://localhost:3010/pay/demo)
  
- **Merchant Dashboard**: [http://localhost:3020](http://localhost:3020)

- **Databases**:
  - PostgreSQL: `localhost:5432` (spg/spgpass)
  - Redis: `localhost:6379`

## Testing the API

Create a test payment intent:

```bash
curl -X POST http://localhost:8080/v1/payment-intents \
  -H "Content-Type: application/json" \
  -d '{
    "merchantId": "00000000-0000-0000-0000-000000000000",
    "orderId": "test-order-123",
    "amount": 100.50,
    "currency": "USDC",
    "chain": "polygon"
  }'
```

Retrieve payment intent:
```bash
curl http://localhost:8080/v1/payment-intents/{intent-id}
```

## Architecture

The system follows a layered architecture pattern:

- **Frontend Apps** (React/Next.js): User interfaces for different use cases
- **API Layer** (.NET 9): RESTful endpoints with OpenAPI documentation  
- **Domain Layer**: Business entities and value objects
- **Infrastructure Layer**: Database, external integrations, blockchain clients
- **Background Workers**: Payment processing, treasury operations

## Development

### Commands

- `make dev-up` - Start all services with Docker Compose
- `make dev-down` - Stop and remove all containers  
- `make api-watch` - Run API with hot reload
- `make workers-watch` - Run background workers with hot reload
- `make web-dev` - Start all frontend apps in development mode
- `make codegen` - Regenerate TypeScript API client from OpenAPI spec

### Project Structure

```
├── apps/                    # Frontend applications
│   ├── checkout/           # Hosted payment pages
│   ├── merchant-dashboard/ # Merchant operations UI
│   ├── shopify-admin/     # Shopify embedded app
│   └── storefront-widget/ # Payment buttons/widgets
├── services/               # .NET backend services
│   ├── Gateway.Api/       # REST API endpoints
│   ├── Gateway.Domain/    # Business domain
│   └── Gateway.Infrastructure/ # Data & external services
├── packages/              # Shared TypeScript packages
│   ├── ui/               # React component library
│   ├── hooks/            # Shared React hooks
│   └── api-client/       # Generated API client
├── spec/                 # OpenAPI & webhook schemas
├── infra/               # Infrastructure & deployment
└── docs/                # Documentation
```

### Database Migrations

Run EF Core migrations:
```bash
cd services/Gateway.Api
dotnet ef database update
```

### Mock RPC Server

The development environment includes a mock Polygon RPC server that simulates blockchain events. It automatically returns mock USDC transfer events to demonstrate payment processing.

For production, replace `CHAIN_RPC_URL` with a real Polygon RPC endpoint.

## Production Deployment

See `infra/` directory for:
- Docker production builds
- Kubernetes Helm charts  
- Terraform infrastructure templates

## Contributing

1. Follow existing code conventions
2. Run `pnpm lint` and `pnpm typecheck` before committing
3. Add tests for new functionality
4. Update OpenAPI spec for API changes