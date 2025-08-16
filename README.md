# CRUD Web Application

A self-hosted web application with Docker Compose orchestration featuring:
- PostgreSQL database
- Rust API server (Axum framework)
- Single-page application (Vanilla JS + Vite)

## Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Web      │    │     API     │    │  Database   │
│   (nginx)   │────│   (rust)    │────│ (postgres)  │
│   Port 80   │    │  Port 8080  │    │  Port 5432  │
└─────────────┘    └─────────────┘    └─────────────┘
```

## Quick Start

1. Clone the repository and navigate to the project directory
2. Copy `.env` and update the database password:
   ```bash
   cp .env .env.local
   # Edit .env.local with a secure password
   ```
3. Start the application:
   ```bash
   docker-compose up -d
   ```
4. Access the application at http://localhost:8000

**Access points:**
- Website: http://localhost:8000
- API: http://localhost:8080  
- Database: Only accessible within Docker network (secure)

## API Endpoints

- `GET /health` - Health check
- `GET /items` - List items (supports ?limit=N&offset=N)
- `POST /items` - Create item
- `GET /items/{id}` - Get item by ID
- `PUT /items/{id}` - Update item
- `DELETE /items/{id}` - Delete item

## Development

### Rust API
```bash
cd api
cargo run
```

### Frontend
```bash
cd web
npm install
npm run dev
```

### Database
The PostgreSQL database is initialized with a sample schema in `init.sql`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| DB_NAME | crud_app | Database name |
| DB_USER | crud_user | Database user |
| DB_PASSWORD | crud_password | Database password |
| RUST_LOG | info | Log level for API |
| API_PORT | 8080 | API server port |

## Security Notes

- Change the default database password in production
- The application includes CORS headers for API access
- Nginx serves static files and proxies API requests
- Uses non-root users in containers

## Monitoring

- API health check: http://localhost:8080/health
- Database logs: `docker-compose logs database`
- API logs: `docker-compose logs api`
- Web logs: `docker-compose logs web`