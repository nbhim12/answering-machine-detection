# PR #1: Human Detection - Setup Guide

## 🎉 What's Been Built

### ✅ Completed Features

1. **Database Schema & ORM**
   - Comprehensive Prisma schema with Users, Calls, AMD Events
   - Better-Auth integration for authentication
   - Full TypeScript type safety

2. **UI Components**
   - Modern dial interface with phone number input
   - AMD strategy selector (4 strategies)
   - Call status display with real-time updates
   - Test number quick-select buttons

3. **API Endpoints**
   - `POST /api/dial` - Initiate outbound calls
   - `POST /api/webhooks/twilio/status` - Handle call status updates
   - `POST /api/webhooks/twilio/amd` - Process AMD detection results
   - `GET /api/calls/[id]` - Fetch call details

4. **Twilio Integration**
   - Call initiation with AMD enabled
   - Webhook processing
   - TwiML generation for different scenarios
   - Human vs. Machine detection logic

## 🚀 Setup Instructions

### 1. Database Setup

First, make sure you have PostgreSQL running. Then run migrations:

```bash
# Run Prisma migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate
```

### 2. Environment Variables

Update your `.env` file with your Twilio credentials:

```env
# Database (update if using external Postgres)
DATABASE_URL="your-postgresql-connection-string"

# Better-Auth
BETTER_AUTH_SECRET="your-secret-key-min-32-chars-change-in-production"
BETTER_AUTH_URL="http://localhost:3000"

# Twilio (REQUIRED for PR #1)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"  # Your Twilio phone number

# Webhook URLs (will be set up with ngrok)
TWILIO_STATUS_CALLBACK_URL="https://your-ngrok-url.ngrok.io/api/webhooks/twilio/status"
TWILIO_AMD_CALLBACK_URL="https://your-ngrok-url.ngrok.io/api/webhooks/twilio/amd"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 3. Get Twilio Credentials

1. Sign up at [twilio.com](https://www.twilio.com/try-twilio)
2. Get your Account SID and Auth Token from the dashboard
3. Purchase a phone number (or use trial number)
4. Copy credentials to `.env`

### 4. Set Up ngrok for Webhooks

Twilio needs to send webhooks to your local server. Use ngrok:

```bash
# Install ngrok (if not already installed)
# https://ngrok.com/download

# Start ngrok tunnel
ngrok http 3000
```

You'll see output like:
```
Forwarding  https://abc123.ngrok.io -> http://localhost:3000
```

Update your `.env` file with the ngrok URL:
```env
TWILIO_STATUS_CALLBACK_URL="https://abc123.ngrok.io/api/webhooks/twilio/status"
TWILIO_AMD_CALLBACK_URL="https://abc123.ngrok.io/api/webhooks/twilio/amd"
```

**Important**: Restart your Next.js dev server after updating `.env`

### 5. Start the Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## 🧪 Testing the System

### Test with Voicemail Numbers

Use these numbers to test machine detection:

1. **Costco**: `1-800-774-2678`
2. **Nike**: `1-800-806-6453`
3. **PayPal**: `1-888-221-1161`

### Expected Behavior

**Voicemail Detection:**
1. Enter a test number (e.g., Costco)
2. Select "Twilio Native" strategy
3. Click "Dial Now"
4. Call status shows: INITIATED → RINGING → ANSWERED → DETECTING
5. AMD detects machine greeting (>5 words)
6. System hangs up automatically
7. Call status shows: COMPLETED
8. Detection result: "Machine Detected" with confidence score

**Human Detection (test with your own phone):**
1. Enter your mobile number
2. Select "Twilio Native" strategy
3. Click "Dial Now"
4. Answer the call immediately
5. Say "Hello" quickly
6. AMD detects human (short greeting)
7. System connects and plays welcome message
8. Call status shows: CONNECTED
9. Detection result: "Human Answered" with high confidence

### Monitoring Calls

**Check the database:**
```bash
npx prisma studio
```

Browse the `Call` and `AmdEvent` tables to see:
- Call records with status, timing, detection results
- Event timeline for each call
- Confidence scores and raw AMD data

**Check the console logs:**
- Real-time status updates
- AMD detection results
- Webhook processing logs

## 📊 Understanding AMD Detection

### Twilio Native AMD

**How it works:**
- Twilio analyzes the first few seconds of audio
- Detects greeting length, speech patterns
- Classifies as: human, machine_start, machine_end_beep, fax, unknown

**Typical Results:**
- **Human**: Short greeting ("Hello", "Yes")
- **Machine**: Longer greeting (>5 words)
- **Accuracy**: ~85%
- **Latency**: ~5 seconds

### Detection Logic

```
IF AnsweredBy == "human"
  → Connect to live session
  → Play welcome message
  → Status: CONNECTED

ELSE IF AnsweredBy == "machine" | "voicemail"
  → Hang up immediately
  → Status: COMPLETED
  → Save detection result

ELSE IF AnsweredBy == "unknown"
  → Treat as human (fallback)
  → Continue with call
```

## 🐛 Troubleshooting

### "Call not initiating"

**Check:**
1. Twilio credentials are correct in `.env`
2. Environment variables loaded (restart dev server)
3. Database is running and migrations completed
4. Check terminal for error logs

### "Webhooks not firing"

**Check:**
1. ngrok is running
2. Webhook URLs in `.env` match ngrok URL
3. Dev server restarted after updating `.env`
4. Check ngrok dashboard at `http://127.0.0.1:4040`

### "AMD not detecting properly"

**Check:**
1. Using async AMD (`asyncAmd: 'true'`)
2. AMD callback URL is correct
3. Check Twilio logs in dashboard
4. Verify test number answers (not busy/no answer)

### "Database errors"

**Fix:**
```bash
# Reset database
npx prisma migrate reset

# Regenerate client
npx prisma generate

# Restart dev server
npm run dev
```

## 📝 API Documentation

### POST /api/dial

**Request:**
```json
{
  "targetNumber": "+18007742678",
  "amdStrategy": "TWILIO_NATIVE"
}
```

**Response:**
```json
{
  "callId": "cm3abc123xyz",
  "status": "RINGING",
  "message": "Call initiated successfully",
  "twilioSid": "CAxxxxxxxxxxxxxxxxxxxx"
}
```

### GET /api/calls/[id]

**Response:**
```json
{
  "id": "cm3abc123xyz",
  "userId": "user123",
  "targetNumber": "+18007742678",
  "twilioSid": "CAxxxxxxxxxxxxxxxxxxxx",
  "amdStrategy": "TWILIO_NATIVE",
  "status": "COMPLETED",
  "detectionResult": "MACHINE",
  "detectionConfidence": 0.85,
  "dialedAt": "2025-11-03T10:30:00Z",
  "answeredAt": "2025-11-03T10:30:15Z",
  "detectedAt": "2025-11-03T10:30:20Z",
  "hungUpAt": "2025-11-03T10:30:21Z",
  "amdEvents": [...]
}
```

## 🎯 Next Steps (PR #2)

After testing PR #1, move to PR #2:

1. **Machine/Voicemail Detection Improvements**
   - Fine-tune detection parameters
   - Add retry logic for low confidence
   - Implement edge case handling

2. **UI Enhancements**
   - Real-time status updates (WebSocket/SSE)
   - Live event feed
   - Call history dashboard

3. **Testing Rigor**
   - 10+ calls per strategy
   - Log false positives/negatives
   - Performance metrics

## ✅ PR #1 Checklist

Before creating the PR, verify:

- [ ] Database migrations run successfully
- [ ] All API endpoints respond correctly
- [ ] Twilio integration works (test call initiated)
- [ ] Webhooks fire and process correctly
- [ ] Human detection works (test with your phone)
- [ ] Machine detection works (test with voicemail numbers)
- [ ] Database records created correctly
- [ ] No TypeScript errors
- [ ] Console logs show expected behavior

## 🤝 Questions?

Check:
- README.md for architecture overview
- Prisma Studio for database inspection
- Twilio Console for call logs
- ngrok dashboard for webhook inspection

---

**PR #1 Status: Ready for Testing** 🚀
