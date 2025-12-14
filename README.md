# Siday Frontend - Angular Application

This is an Angular frontend application that communicates with a Laravel backend API.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker Desktop installed and running
- Laravel backend located at `C:\Users\63992\Downloads\Siday` (or update paths in `docker-compose.yml`)

### Running with Docker Compose

1. **Update docker-compose.yml paths** (if your backend is in a different location):
   ```yaml
   # In docker-compose.yml, update these paths:
   backend:
     build:
       context: C:/Users/63992/Downloads/Siday/laravel-12.x  # Your Laravel backend path
     volumes:
       - C:/Users/63992/Downloads/Siday/laravel-12.x:/var/www/html
   ```

2. **Start all services**:
   ```bash
   docker compose up --build
   ```

3. **Run database migrations** (in a new terminal):
   ```bash
   docker compose exec backend php artisan migrate
   ```

4. **Access the application**:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/api

### Docker Services

The `docker-compose.yml` orchestrates three services:

- **frontend**: Angular application served via Nginx (port 4200)
- **backend**: Laravel API server (port 8000)
- **db**: MySQL database (port 3307 externally, 3306 internally)

## 🛠️ Development Setup (Without Docker)

### Prerequisites
- Node.js 20+ and npm
- Angular CLI: `npm install -g @angular/cli`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start
# or
ng serve
```

The application will be available at `http://localhost:4200`

### Environment Configuration

The application uses environment files for configuration:

- **Development**: `src/environment/environment.ts`
  - API Base: `http://localhost:8000/api`

- **Production**: `src/environment/environment.prod.ts`
  - API Base: `http://localhost:8000/api` (configurable via Docker)

## 📁 Project Structure

```
src/
├── app/
│   ├── core/           # Core services (API, Auth, Interceptors)
│   ├── pages/          # Page components
│   │   ├── api-demo/   # Example component demonstrating API integration
│   │   ├── auth/       # Authentication pages
│   │   ├── home/       # Home page
│   │   └── ...
│   └── shared/         # Shared components and modules
├── environment/        # Environment configuration files
└── styles.css          # Global styles
```

## 🔌 API Integration

### Example Component

Visit `/api-demo` to see an example component that demonstrates:
- Fetching data from Laravel API endpoints
- Displaying featured, trending, and latest stories
- Error handling and loading states

### API Service

The `Api` service (`src/app/core/api.ts`) provides methods for:
- Authentication (login, register, logout)
- Stories (get, create, update, delete)
- Chapters (get, create, update, delete)
- Comments (get, add, like, report)
- Library (add, remove, search)

### HTTP Interceptor

The `authInterceptor` automatically adds Bearer tokens to authenticated requests.

## 🐳 Docker Configuration

### Dockerfile

Multi-stage build:
1. **Builder stage**: Installs dependencies and builds the Angular app
2. **Nginx stage**: Serves the built application

### Nginx Configuration

The `nginx.conf` file configures:
- Angular routing support (SPA)
- Gzip compression
- Static asset caching
- Security headers

### Environment Variables

For Docker builds, you can override the API URL:
```bash
docker compose up --build -e API_BASE_URL=http://your-backend-url/api
```

## 🔧 Building for Production

```bash
# Build the application
npm run build

# The output will be in dist/Siday_frontend/browser/
```

## 🧪 Testing

```bash
# Run unit tests
npm test
```

## 📝 API Endpoints

The frontend expects the following Laravel API endpoints:

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Stories
- `GET /api/landing/featured` - Featured stories for landing page
- `GET /api/landing/trending` - Trending stories
- `GET /api/landing/latest` - Latest stories
- `GET /api/stories/{id}` - Get story details
- `GET /api/stories/{id}/chapters` - Get story chapters

See `src/app/core/api.ts` for the complete API interface.

## 🔒 CORS Configuration

The Laravel backend must be configured to allow CORS requests from:
- `http://localhost:4200` (development)
- `http://localhost:4200` (Docker)

Ensure your Laravel `config/cors.php` includes:
```php
'allowed_origins' => [
    'http://localhost:4200',
    'http://127.0.0.1:4200',
],
```

## 🐛 Troubleshooting

### CORS Errors
- Ensure the Laravel backend CORS configuration allows `http://localhost:4200`
- Check that the backend is running on port 8000
- Verify the API base URL in `src/environment/environment.ts`

### Docker Issues
- Make sure Docker Desktop is running
- Check that ports 4200, 8000, and 3306 are not in use
- Verify the backend path in `docker-compose.yml` is correct

### API Connection Issues
- Verify the backend is running: `http://localhost:8000/up`
- Check browser console for error messages
- Ensure the API base URL includes `/api` prefix

## 📚 Additional Resources

- [Angular Documentation](https://angular.dev)
- [Laravel Documentation](https://laravel.com/docs)
- [Docker Documentation](https://docs.docker.com)

## 🎯 Next Steps

1. Update `docker-compose.yml` with your Laravel backend path
2. Run `docker compose up --build`
3. Visit `http://localhost:4200/api-demo` to test API integration
4. Start building your features!

---

**Happy coding! 🎉**
# Siday_frontend
# Siday_frontend
