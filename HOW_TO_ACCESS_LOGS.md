# How to Access Docker Logs - Complete Guide

This guide teaches you how to access and read Docker logs to debug issues.

## 📋 Quick Reference

### View All Container Logs
```bash
docker compose logs
```

### View Logs for Specific Service
```bash
docker compose logs frontend
docker compose logs backend
docker compose logs db
```

### Follow Logs in Real-Time (Like `tail -f`)
```bash
docker compose logs -f
docker compose logs -f frontend
```

### View Last N Lines
```bash
docker compose logs --tail=50 frontend
docker compose logs --tail=100 backend
```

### View Logs Since Specific Time
```bash
docker compose logs --since 10m frontend  # Last 10 minutes
docker compose logs --since 1h backend    # Last 1 hour
docker compose logs --since 2024-01-01T00:00:00  # Since specific date
```

## 🔍 Step-by-Step: Finding Errors

### Step 1: Check if Containers are Running
```bash
docker compose ps
```

**What to look for:**
- `STATUS` column should show "Up" (not "Exited" or "Restarting")
- If a container keeps restarting, there's likely an error

### Step 2: View Recent Logs
```bash
# View last 50 lines of all services
docker compose logs --tail=50

# View logs for a specific service
docker compose logs --tail=50 frontend
```

### Step 3: Follow Logs in Real-Time
```bash
# Watch all logs as they happen
docker compose logs -f

# Watch specific service
docker compose logs -f frontend
```

### Step 4: Check Build Logs
```bash
# Build and see all output
docker compose build --progress=plain

# Build specific service
docker compose build --progress=plain frontend
```

## 🐛 Common Error Patterns

### Build Errors
Look for:
- `ERROR:` lines
- `failed to solve` messages
- Exit codes (like `exit code: 1`)

**Example:**
```bash
docker compose build frontend
```

### Runtime Errors
Look for:
- `Error:` or `ERROR:` messages
- Stack traces
- Connection refused errors
- Port already in use

**Example:**
```bash
docker compose logs frontend
```

### Database Connection Errors
Look for:
- `Connection refused`
- `Access denied`
- `Unknown database`

**Example:**
```bash
docker compose logs backend | grep -i "database\|mysql\|connection"
```

## 📊 Advanced Log Commands

### Filter Logs by Keyword
```bash
# Find errors only
docker compose logs frontend | grep -i error

# Find specific API calls
docker compose logs backend | grep -i "api\|route"

# Find database queries
docker compose logs backend | grep -i "sql\|query"
```

### Save Logs to File
```bash
# Save all logs
docker compose logs > docker-logs.txt

# Save specific service logs
docker compose logs frontend > frontend-logs.txt

# Save with timestamps
docker compose logs -t > docker-logs-with-timestamps.txt
```

### View Logs from Specific Container
```bash
# Using container name
docker logs siday_frontend
docker logs siday_backend
docker logs siday_db

# Follow logs
docker logs -f siday_frontend

# Last 100 lines
docker logs --tail=100 siday_frontend
```

## 🛠️ Debugging Workflow

### 1. Check Container Status
```bash
docker compose ps
```

### 2. If Container is Not Running
```bash
# Check why it stopped
docker compose logs [service-name]

# Check exit code
docker compose ps -a
```

### 3. If Container Keeps Restarting
```bash
# View logs to see crash reason
docker compose logs --tail=100 [service-name]

# Check resource limits
docker stats
```

### 4. If Build Fails
```bash
# Build with verbose output
docker compose build --progress=plain [service-name]

# Check Dockerfile syntax
docker compose config
```

## 📝 Example: Finding the Errors We Just Fixed

Here's how you would have found the errors:

```bash
# 1. Try to build
docker compose build frontend

# 2. See the error output:
# ERROR: Property 'data' does not exist on type '{}'
# ERROR: history.back() is not recognized

# 3. The errors point to specific files:
# - src/app/pages/reader/reader.component.ts:37
# - src/app/pages/reader/reader.component.html:3

# 4. Fix the errors in those files
```

## 🎯 Pro Tips

1. **Always check logs after `docker compose up`**
   ```bash
   docker compose up -d  # Start in background
   docker compose logs -f  # Follow logs
   ```

2. **Use `--tail` to limit output**
   ```bash
   docker compose logs --tail=20  # Last 20 lines only
   ```

3. **Combine with grep for filtering**
   ```bash
   docker compose logs | grep -i error
   ```

4. **Check logs before reporting issues**
   - Most errors are visible in logs
   - Copy relevant log sections when asking for help

5. **Use timestamps for debugging**
   ```bash
   docker compose logs -t  # Include timestamps
   ```

## 🔗 Related Commands

```bash
# View container details
docker inspect siday_frontend

# View container resource usage
docker stats

# Execute commands in running container
docker compose exec frontend sh
docker compose exec backend php artisan tinker

# Restart a service and watch logs
docker compose restart frontend && docker compose logs -f frontend
```

## 📚 Summary

**Most Common Commands:**
- `docker compose logs` - View all logs
- `docker compose logs -f [service]` - Follow logs in real-time
- `docker compose logs --tail=50 [service]` - Last 50 lines
- `docker compose build [service]` - Build and see errors
- `docker compose ps` - Check container status

**Remember:** Logs are your best friend when debugging Docker issues! 🐳

