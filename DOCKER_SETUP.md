# Docker Setup Guide for Windows

This guide will help you set up and run both the Laravel backend and Angular frontend using Docker on Windows.

## Prerequisites

1. **Docker Desktop** installed and running
   - Download from: https://www.docker.com/products/docker-desktop
   - Make sure it's running (you should see the Docker icon in your system tray)

2. **Laravel Backend** located at `C:\Users\63992\Downloads\Siday`
   - If your backend is in a different location, update the paths in `docker-compose.yml`

## Step-by-Step Setup

### 1. Update docker-compose.yml

Open `docker-compose.yml` and update the backend paths:

```yaml
backend:
  build:
    context: C:/Users/63992/Downloads/Siday/laravel-12.x  # Update this
  volumes:
    - C:/Users/63992/Downloads/Siday/laravel-12.x:/var/www/html  # Update this
```

**Important Notes:**
- Use forward slashes (`/`) or backslashes (`\\`) - Docker Desktop handles both
- Use absolute paths (full Windows path)
- Make sure the path points to your Laravel backend directory

### 2. Verify Backend Dockerfile

Ensure your Laravel backend has a `Dockerfile` in its root directory. If not, you may need to create one or update the `dockerfile` path in `docker-compose.yml`.

### 3. Start the Services

Open PowerShell or Command Prompt in the frontend directory and run:

```bash
docker compose up --build
```

This will:
- Build the Angular frontend Docker image
- Build the Laravel backend Docker image (if Dockerfile exists)
- Start MySQL database
- Start all services

### 4. Run Database Migrations

In a new terminal window, run:

```bash
docker compose exec backend php artisan migrate
```

If you need to seed the database:

```bash
docker compose exec backend php artisan db:seed
```

### 5. Access the Application

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:8000
- **API Health Check**: http://localhost:8000/up

### 6. Test API Integration

Visit http://localhost:4200/api-demo to see the example component that fetches and displays data from the Laravel backend.

## Troubleshooting

### Port Already in Use

If you get an error that a port is already in use:

1. **Port 4200** (Frontend): Change in `docker-compose.yml`:
   ```yaml
   frontend:
     ports:
       - "4201:80"  # Change 4200 to 4201
   ```

2. **Port 8000** (Backend): Change in `docker-compose.yml`:
   ```yaml
   backend:
     ports:
       - "8001:8000"  # Change 8000 to 8001
   ```
   Also update `src/environment/environment.ts`:
   ```typescript
   apiBase: 'http://localhost:8001/api'
   ```

3. **Port 3306** (MySQL): Already changed to 3307 to avoid conflicts. If you need a different port:
   ```yaml
   db:
     ports:
       - "3308:3306"  # Change 3307 to 3308 (or any available port)
   ```
   **Note:** The backend connects internally via Docker network, so changing the external port doesn't affect backend connectivity.

### Backend Build Fails

If the backend build fails:

1. Check that the path in `docker-compose.yml` is correct
2. Verify the Laravel backend has a `Dockerfile`
3. Check Docker Desktop logs: `docker compose logs backend`

### CORS Errors

If you see CORS errors in the browser console:

1. Ensure Laravel backend CORS config allows `http://localhost:4200`
2. Check `config/cors.php` in your Laravel backend
3. Restart the backend container: `docker compose restart backend`

### Database Connection Issues

If the backend can't connect to the database:

1. Check that the database container is running: `docker compose ps`
2. Verify database credentials in `docker-compose.yml` match Laravel `.env`
3. Wait for database to be healthy: `docker compose logs db`

## Useful Docker Commands

```bash
# View running containers
docker compose ps

# View logs
docker compose logs frontend
docker compose logs backend
docker compose logs db

# Restart a service
docker compose restart frontend
docker compose restart backend

# Stop all services
docker compose down

# Stop and remove volumes (clears database)
docker compose down -v

# Rebuild and restart
docker compose up --build -d

# Execute commands in containers
docker compose exec backend php artisan migrate
docker compose exec backend php artisan tinker
docker compose exec db mysql -u siday_user -psiday_password siday
```

## Development Workflow

### Making Changes

1. **Frontend changes**: 
   - Edit files in `src/`
   - Rebuild: `docker compose up --build frontend`
   - Or use `ng serve` locally for faster development

2. **Backend changes**:
   - Edit files in your Laravel backend directory
   - Changes are reflected immediately (volume mount)
   - May need to clear cache: `docker compose exec backend php artisan config:clear`

### Hot Reload (Development)

For faster development, you can run the frontend locally while using Docker for backend:

1. Start only backend and database:
   ```bash
   docker compose up backend db
   ```

2. In another terminal, run Angular locally:
   ```bash
   npm start
   ```

This gives you hot reload for frontend changes while still using Docker for backend services.

## Production Build

To build for production:

```bash
# Build frontend
docker compose build frontend

# Or build everything
docker compose build
```

The production build is optimized and minified, ready for deployment.

## Next Steps

1. ✅ Update `docker-compose.yml` with your backend path
2. ✅ Run `docker compose up --build`
3. ✅ Visit http://localhost:4200/api-demo
4. ✅ Start building your features!

---

**Need Help?** Check the main README.md for more information.

