# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Update Backend Path

Edit `docker-compose.yml` and update the backend path:

```yaml
backend:
  build:
    context: C:/Users/63992/Downloads/Siday/laravel-12.x  # Your path here
  volumes:
    - C:/Users/63992/Downloads/Siday/laravel-12.x:/var/www/html  # Your path here
```

### 2. Start Everything

```bash
docker compose up --build
```

### 3. Run Migrations

In a new terminal:

```bash
docker compose exec backend php artisan migrate
```

## ✅ That's It!

- Frontend: http://localhost:4200
- Backend: http://localhost:8000
- API Demo: http://localhost:4200/api-demo

## 📚 More Information

- Full Docker setup: See `DOCKER_SETUP.md`
- General documentation: See `README.md`
- Backend integration: See `BACKEND_INTEGRATION.md`

