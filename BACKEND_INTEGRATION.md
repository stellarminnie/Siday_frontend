# Backend Integration Guide

## ✅ Integration Status: **FULLY CONFIGURED**

All critical issues have been fixed! Your frontend and backend are now properly integrated.

---

## 🔧 What Was Fixed

### 1. **CORS Configuration** ✅
- Added CORS middleware to Laravel (`bootstrap/app.php`)
- Created `config/cors.php` with proper CORS settings
- Configured allowed origins: `http://localhost:4200` (Angular default)

### 2. **Environment Configuration** ✅
- Updated backend `.env` with correct port: `APP_URL=http://localhost:8000`
- Added Sanctum stateful domains for Angular frontend
- Configured frontend URL for proper token authentication

### 3. **API Integration** ✅
- All API routes verified and match frontend expectations
- Authentication using Laravel Sanctum + Bearer tokens
- Comprehensive API coverage:
  - ✅ Auth routes (login, register, password reset)
  - ✅ Admin routes (story approval, featured, reports)
  - ✅ Author routes (create/edit stories & chapters)
  - ✅ Public routes (stories, comments, library, ratings)

---

## 🚀 Running the Application

### Backend (Laravel)

**Option 1: Using Docker (Recommended)**
```bash
cd /home/chielsy3992/Siday/laravel-12.x

# Start all services (Laravel, MySQL, Nginx, phpMyAdmin)
docker-compose up -d

# Run migrations
docker-compose exec app php artisan migrate

# Backend will be available at: http://localhost:8000
```

**Option 2: Using PHP Artisan Serve**
```bash
cd /home/chielsy3992/Siday/laravel-12.x

# Start the development server
php artisan serve --port=8000

# Backend will be available at: http://localhost:8000
```

### Frontend (Angular)

```bash
cd /home/chielsy3992/Siday_frontend

# Install dependencies (if not done)
npm install

# Start development server
npm start
# or
ng serve

# Frontend will be available at: http://localhost:4200
```

---

## 🔍 Testing the Integration

1. **Start the backend** (Docker or artisan serve)
2. **Start the frontend** (ng serve)
3. **Open browser**: http://localhost:4200
4. **Test authentication**: Try registering or logging in
5. **Check browser console**: Should see no CORS errors

### Verify Backend is Running
- API Health Check: http://localhost:8000/up
- phpMyAdmin (if using Docker): http://localhost:8081

---

## 📋 Configuration Summary

### Frontend Configuration
- **Location**: `src/environment/environment.ts`
- **API Base URL**: `http://localhost:8000/api`
- **Authentication**: Bearer token via HTTP interceptor

### Backend Configuration
- **Location**: `/home/chielsy3992/Siday/laravel-12.x`
- **Port**: 8000
- **Database**: MySQL (Docker container)
- **API Prefix**: `/api`
- **Authentication**: Laravel Sanctum

### CORS Settings
```json
{
  "allowed_origins": [
    "http://localhost:4200",
    "http://localhost:3000",
    "http://127.0.0.1:4200"
  ],
  "allowed_methods": ["*"],
  "allowed_headers": ["*"],
  "supports_credentials": true
}
```

---

## 🛠️ Troubleshooting

### CORS Errors
If you still see CORS errors:
```bash
cd /home/chielsy3992/Siday/laravel-12.x
php artisan config:clear
php artisan cache:clear
php artisan route:clear
```

### Database Connection Issues
```bash
# Check if MySQL container is running
docker-compose ps

# Restart database
docker-compose restart db
```

### Port Already in Use
```bash
# If port 8000 is in use, update both:
# 1. Backend .env: APP_URL=http://localhost:XXXX
# 2. Frontend environment.ts: apiBase: 'http://localhost:XXXX/api'
```

---

## 📊 API Endpoints Summary

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/stories/pending` - Pending stories
- `POST /api/admin/stories/{id}/approve` - Approve story
- `GET /api/admin/reports` - View reports

### Stories & Content
- `GET /api/stories/{id}` - Get story details
- `GET /api/stories/{id}/chapters` - Get chapters
- `POST /api/author/stories` - Create story
- `POST /api/stories/{id}/comments` - Add comment

See `routes/api.php` for complete endpoint list.

---

## ✅ Next Steps

1. **Run migrations**: `docker-compose exec app php artisan migrate`
2. **Seed data** (optional): Create database seeders for test data
3. **Start both servers**: Backend (port 8000) + Frontend (port 4200)
4. **Test the application**: Register, login, and explore features

---

## 💡 Notes

- Backend runs on **port 8000** via Docker/Nginx
- Frontend runs on **port 4200** (Angular default)
- Database accessible via phpMyAdmin at **port 8081**
- All API calls use Bearer token authentication
- CORS is configured for all development ports

**Happy coding! 🎉**
