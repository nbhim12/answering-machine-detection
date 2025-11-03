# Database Setup Guide

## Quick Start with Docker

### 1. Install Docker Desktop

If you don't have Docker installed:
- Download from: https://www.docker.com/products/docker-desktop/
- Install and start Docker Desktop
- Verify installation: `docker --version`

### 2. Start PostgreSQL Database

```powershell
# Start the database
docker-compose up -d

# Check if it's running
docker ps

# You should see: amd_postgres running on port 5432
```

### 3. Run Database Migrations

```powershell
# Generate Prisma client
npx prisma generate

# Run migrations to create tables
npx prisma migrate dev --name init

# Open Prisma Studio to view database
npx prisma studio
```

### 4. Verify Database

Prisma Studio should open at `http://localhost:5555`

You should see these tables:
- ✅ users
- ✅ sessions
- ✅ verifications
- ✅ calls
- ✅ amd_events

## Docker Commands

```powershell
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View logs
docker-compose logs -f postgres

# Stop and remove all data
docker-compose down -v

# Restart database
docker-compose restart
```

## Connection Details

- **Host**: localhost
- **Port**: 5432
- **Database**: amd_system
- **Username**: postgres
- **Password**: postgres
- **Connection String**: `postgresql://postgres:postgres@localhost:5432/amd_system?schema=public`

## Troubleshooting

### "Port 5432 already in use"

Another PostgreSQL instance is running. Options:
1. Stop the other instance
2. Change port in `docker-compose.yml` (e.g., '5433:5432')

### "docker: command not found"

Docker is not installed or not in PATH:
1. Install Docker Desktop
2. Restart your terminal
3. Verify: `docker --version`

### "Cannot connect to database"

Check if Docker is running:
```powershell
docker ps
```

If container isn't listed:
```powershell
docker-compose up -d
```

### Reset Database

If you need to start fresh:
```powershell
# Stop and remove database
docker-compose down -v

# Start fresh
docker-compose up -d

# Run migrations again
npx prisma migrate dev --name init
```

## Alternative: Without Docker

If you can't use Docker, you can:

### Option 1: Install PostgreSQL Directly
- Download: https://www.postgresql.org/download/windows/
- Install PostgreSQL 15+
- Create database: `amd_system`
- Update `.env` with your credentials

### Option 2: Use Cloud Database (Free Tier)

**Supabase** (Recommended):
1. Sign up at https://supabase.com
2. Create new project
3. Copy connection string
4. Update `DATABASE_URL` in `.env`

**Neon**:
1. Sign up at https://neon.tech
2. Create project
3. Copy connection string
4. Update `DATABASE_URL` in `.env`

**Railway**:
1. Sign up at https://railway.app
2. New Project → PostgreSQL
3. Copy connection string
4. Update `DATABASE_URL` in `.env`

## Next Steps

After database is set up:
1. ✅ Database running
2. ✅ Migrations completed
3. ⏭️ Configure Twilio credentials in `.env`
4. ⏭️ Set up ngrok for webhooks
5. ⏭️ Test the application

See `SETUP_PR1.md` for complete testing guide.
