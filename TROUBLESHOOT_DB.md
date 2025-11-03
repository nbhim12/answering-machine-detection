# Database Connection Troubleshooting

## Issue: Can't reach Supabase database

### Quick Checks:

1. **Is your Supabase project ready?**
   - Go to https://supabase.com/dashboard
   - Check if your project shows "Active" (green dot)
   - If it says "Setting up" or "Paused", wait a few minutes

2. **Verify Connection String**
   - Go to Project Settings → Database
   - Look for "Connection string" section
   - Make sure you're using the **Direct connection** (not pooler) for migrations
   - Format should be: `postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

3. **Check Password**
   - The password in your connection string must match your Supabase database password
   - Current password in .env: `uMZMOLCDXtabvLgY`
   - If this is wrong, update it

### Solutions:

## Solution 1: Double-Check Connection String (Most Common)

Go to your Supabase dashboard:
1. Click on your project
2. Click Settings (gear icon) → Database
3. Scroll to "Connection string"
4. Select **"URI"** tab (not "JDBC" or others)
5. Copy the ENTIRE string
6. **Important**: Replace `[YOUR-PASSWORD]` with your actual password

Your .env should look like:
```env
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@db.tdfcsrmylgndelftmwql.supabase.co:5432/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@db.tdfcsrmylgndelftmwql.supabase.co:5432/postgres"
```

## Solution 2: Wait for Project to Finish Starting

If you just created the project:
- Wait 2-5 minutes
- Refresh the Supabase dashboard
- Look for green "Active" status
- Try again

## Solution 3: Check Firewall/Network

Test if you can reach Supabase:
```powershell
# Test DNS resolution
nslookup db.tdfcsrmylgndelftmwql.supabase.co

# Test port connectivity (requires telnet)
# If blocked, this is your issue
```

**If firewall is blocking:**
- Try from a different network (phone hotspot)
- Check corporate VPN settings
- Disable VPN temporarily to test

## Solution 4: Use Connection Pooler

Update your `.env` with pooler settings:
```env
# For Supabase, use session mode for migrations
DATABASE_URL="postgresql://postgres:uMZMOLCDXtabvLgY@db.tdfcsrmylgndelftmwql.supabase.co:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:uMZMOLCDXtabvLgY@db.tdfcsrmylgndelftmwql.supabase.co:5432/postgres"
```

Note: Port changed from 5432 to 6543 (connection pooler)

## Solution 5: Try Different Database Provider

If Supabase isn't working, try Neon (even faster):

### Neon Setup (2 minutes):
1. Go to https://neon.tech
2. Sign up (free)
3. Create project: `amd-system`
4. Copy the connection string (shown immediately)
5. Update .env:
   ```env
   DATABASE_URL="your-neon-connection-string"
   ```
6. Run: `npm run db:push`

### Alternative: Railway
1. Go to https://railway.app
2. Sign up with GitHub
3. New Project → PostgreSQL
4. Copy connection string
5. Update .env
6. Run migrations

## Quick Test Script

Create a test file to verify connection:

**test-db.js**:
```javascript
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  try {
    await prisma.$connect()
    console.log('✅ Database connection successful!')
  } catch (error) {
    console.error('❌ Database connection failed:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
```

Run it:
```powershell
node test-db.js
```

## What to Do Right Now:

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Check Project Status**: Is it "Active"?
3. **Verify Connection String**:
   - Settings → Database → Connection string (URI)
   - Make sure password is correct
4. **Update .env** if needed
5. **Try again**: `npm run db:push`

If still not working after these steps, I recommend trying **Neon** or **Railway** instead - they're sometimes more reliable for certain networks.

## Need More Help?

Share:
- Is your Supabase project showing as "Active"?
- Can you see the database in the Supabase dashboard?
- Are you behind a corporate firewall/VPN?
- What's the exact error when you run `npm run db:push`?
