# Quick Database Setup - No Docker Required!

Since Docker is not installed, let's use a **FREE cloud database** instead. This is actually easier and faster!

## Option 1: Supabase (Recommended - Takes 2 minutes)

### Step 1: Create Account
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub (fastest)

### Step 2: Create Project
1. Click "New Project"
2. Name: `amd-system`
3. Database Password: Choose a strong password (save it!)
4. Region: Choose closest to you
5. Click "Create new project"
6. Wait ~2 minutes for setup

### Step 3: Get Connection String
1. Click on "Project Settings" (gear icon)
2. Go to "Database"
3. Scroll to "Connection string"
4. Select "URI" tab
5. Copy the connection string (looks like: `postgresql://postgres:[YOUR-PASSWORD]@...`)
6. **Important**: Replace `[YOUR-PASSWORD]` with the password you chose

### Step 4: Update .env
Open `.env` file and update:
```env
DATABASE_URL="paste-your-supabase-connection-string-here"
```

Example:
```env
DATABASE_URL="postgresql://postgres:your_password@db.abc123xyz.supabase.co:5432/postgres"
```

### Step 5: Run Migrations
```powershell
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Open database viewer
npx prisma studio
```

✅ Done! Your database is ready.

---

## Option 2: Neon (Alternative)

### Step 1: Create Account
1. Go to https://neon.tech
2. Sign up (free tier)

### Step 2: Create Project
1. Click "Create a project"
2. Name: `amd-system`
3. Region: Choose closest
4. Click "Create project"

### Step 3: Get Connection String
1. Copy the connection string shown (it's displayed immediately)
2. It looks like: `postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname`

### Step 4: Update .env
```env
DATABASE_URL="your-neon-connection-string-here"
```

### Step 5: Run Migrations
```powershell
npx prisma generate
npx prisma migrate dev --name init
npx prisma studio
```

---

## Option 3: Install Docker (If you prefer local)

### For Windows:
1. Download Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Install and restart computer
3. Open Docker Desktop
4. Come back and run:
   ```powershell
   docker-compose up -d
   npx prisma migrate dev --name init
   ```

---

## Verify Setup

After running migrations, you should see:
```
✔ Generated Prisma Client
Your database is now in sync with your schema.

✔ Running generate...
✔ Applied 1 migration
```

Check in Prisma Studio (http://localhost:5555):
- ✅ users table
- ✅ sessions table  
- ✅ verifications table
- ✅ calls table
- ✅ amd_events table

---

## Quick Decision Guide

**Use Supabase if:**
- ✅ You want the fastest setup (2 minutes)
- ✅ Don't want to install anything
- ✅ Want a production-ready database
- ✅ Free tier is generous (500MB, good for development)

**Use Docker if:**
- ✅ You want full local control
- ✅ Offline development
- ✅ Already have Docker installed

**I recommend Supabase** - it's literally 2 minutes and you're ready to go! 🚀

---

## Next Steps After Database Setup

1. ✅ Database connected
2. ✅ Migrations run
3. ⏭️ Add Twilio credentials to `.env`
4. ⏭️ Start dev server: `npm run dev`
5. ⏭️ Set up ngrok for webhooks
6. ⏭️ Test your first call!

See `SETUP_PR1.md` for complete guide.
