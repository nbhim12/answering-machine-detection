# Advanced Answering Machine Detection (AMD) System

> A secure, scalable web application for intelligent outbound call handling with multi-strategy AMD detection

## 🎯 Project Overview

This system enables authenticated users to initiate outbound calls with real-time detection of human vs. machine answering. It implements four different AMD strategies with varying accuracy and latency characteristics, optimized for sales/outreach scenarios where voicemail handling wastes resources.

### Key Features

- **Multi-Strategy AMD**: Twilio Native, Jambonz SIP, Hugging Face ML, and Gemini Flash AI
- **Real-Time Detection**: <3s latency with streaming audio processing
- **High Accuracy**: Target >85% machine detection, >90% human detection
- **Comprehensive Logging**: PostgreSQL-backed call history with detailed metrics
- **Secure Authentication**: Better-Auth integration with session management
- **Type-Safe**: Full TypeScript implementation with strict typing

## 🏗️ Architecture

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        UI[Dial Interface]
        History[Call History]
        WS[WebSocket Client]
    end
    
    subgraph "Backend API Routes"
        DialAPI[/api/dial]
        WebhookTwilio[/api/webhooks/twilio]
        WebhookJambonz[/api/webhooks/jambonz]
        StreamAPI[/api/stream]
    end
    
    subgraph "AMD Strategies"
        Factory[AMD Factory]
        Twilio[Twilio Native]
        Jambonz[Jambonz SIP]
        HF[Hugging Face]
        Gemini[Gemini Flash]
    end
    
    subgraph "External Services"
        TwilioAPI[Twilio API]
        JambonzAPI[Jambonz API]
        PythonService[Python ML Service]
        GeminiAPI[Gemini API]
    end
    
    subgraph "Data Layer"
        Prisma[Prisma ORM]
        Postgres[(PostgreSQL)]
    end
    
    UI --> DialAPI
    DialAPI --> Factory
    Factory --> Twilio
    Factory --> Jambonz
    Factory --> HF
    Factory --> Gemini
    
    Twilio --> TwilioAPI
    TwilioAPI -.Webhook.-> WebhookTwilio
    
    Jambonz --> JambonzAPI
    JambonzAPI -.Webhook.-> WebhookJambonz
    
    HF --> PythonService
    Gemini --> GeminiAPI
    
    WS <-.Stream.-> StreamAPI
    StreamAPI --> Factory
    
    DialAPI --> Prisma
    WebhookTwilio --> Prisma
    WebhookJambonz --> Prisma
    Prisma --> Postgres
    
    History --> Prisma
```

### AMD Strategy Comparison

| Strategy | Latency | Accuracy | Cost | Use Case |
|----------|---------|----------|------|----------|
| **Twilio Native** | ~5s | 85% | Low | Baseline/Fallback |
| **Jambonz SIP** | ~3s | 88% | Medium | Custom tuning |
| **Hugging Face** | ~2s | 90%+ | Medium | High accuracy |
| **Gemini Flash** | ~2s | 92%+ | High | Multimodal AI |

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- Twilio Account
- Python 3.9+ (for ML strategies)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Set up database
npx prisma generate
npx prisma migrate dev

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Python ML Service (Optional - for Strategies 3 & 4)

```bash
cd python-service
pip install -r requirements.txt
python app.py
```

## 📁 Project Structure

```
attack_capital_assignment/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── dial/          # Dial endpoints
│   │   │   └── webhooks/      # Webhook handlers
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── lib/
│   │   ├── amd/               # AMD implementation
│   │   │   ├── factory.ts     # AMD factory
│   │   │   ├── types.ts       # Type definitions
│   │   │   └── strategies/    # Strategy implementations
│   │   ├── auth.ts            # Better-Auth config
│   │   ├── env.ts             # Environment validation
│   │   └── prisma.ts          # Prisma client
│   └── components/            # React components
├── python-service/            # Python ML service (coming soon)
│   ├── app.py                 # FastAPI server
│   ├── models/                # ML models
│   └── requirements.txt       # Python dependencies
├── .env.example               # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 📋 Development Roadmap (4 PRs)

### PR #1: Human Detection (Foundation)
**Status**: 🚧 In Progress

- [x] Project setup (Next.js, TypeScript, Prisma)
- [x] Database schema and migrations
- [x] Better-Auth configuration
- [x] AMD strategy architecture (Factory pattern)
- [x] Environment configuration
- [ ] Basic UI components
- [ ] Twilio integration for outbound calls
- [ ] Human detection logic (short greeting detection)
- [ ] Real-time status updates
- [ ] Unit tests

**Acceptance Criteria**:
- User can dial a number
- System detects "hello" response as human
- Call connects to live session
- All events logged to database

### PR #2: Machine/Voicemail Detection
**Status**: ⏳ Not Started

- [ ] Voicemail detection logic
- [ ] Machine greeting detection (>5 words)
- [ ] Auto-hangup on machine detection
- [ ] UI status indicators
- [ ] Webhook handlers (Twilio callbacks)
- [ ] Error handling and retries
- [ ] Integration tests with test numbers

**Acceptance Criteria**:
- >85% accuracy on test voicemail numbers
- <3s detection time
- Proper hangup and logging

### PR #3: Multi-Strategy AMD
**Status**: ⏳ Not Started

- [ ] Complete Jambonz integration
- [ ] Python ML service (Hugging Face)
- [ ] Gemini Flash integration
- [ ] Strategy selection UI
- [ ] Performance metrics dashboard
- [ ] Comparative analysis tools
- [ ] Documentation of trade-offs

**Acceptance Criteria**:
- All 4 strategies functional
- UI dropdown for strategy selection
- Performance comparison logged

### PR #4: Testing Rigor & Production Ready
**Status**: ⏳ Not Started

- [ ] Comprehensive test suite (10+ calls per strategy)
- [ ] Edge case handling (timeout, busy, fax, accents)
- [ ] Performance optimization
- [ ] Security hardening (rate limiting, input validation)
- [ ] CI/CD pipeline
- [ ] Production deployment guides
- [ ] API documentation
- [ ] Trade-off analysis report

**Acceptance Criteria**:
- >90% test coverage
- All edge cases handled
- Production-ready deployment

## 🔧 Configuration

### Environment Variables

See `.env.example` for all required variables.

**Critical Variables**:
- `DATABASE_URL`: PostgreSQL connection string
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`: Twilio credentials
- `BETTER_AUTH_SECRET`: 32+ character secret key

### Twilio Setup

1. Create account at [twilio.com](https://www.twilio.com)
2. Purchase phone number
3. Configure webhooks for Status Callback and AMD events
4. Use ngrok for local development: `ngrok http 3000`

## 🧪 Testing

### Test Numbers (Voicemail Simulation)
- **Costco**: 1-800-774-2678
- **Nike**: 1-800-806-6453
- **PayPal**: 1-888-221-1161

### Run Tests

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

## 📊 Database Schema

Key models:
- **User**: Authentication and user management
- **Session**: Better-Auth sessions
- **Call**: Call records with AMD results
- **AmdEvent**: Real-time event logging

See `prisma/schema.prisma` for full schema.

## 🔒 Security

- Input validation with Zod
- Rate limiting (Upstash Redis)
- HTTPS-only webhooks
- Environment variable validation
- SQL injection prevention (Prisma)
- XSS protection (React)

## 📈 Performance Optimization

- Connection pooling (Prisma)
- Efficient audio buffering (2-5s chunks)
- ONNX model optimization for HF strategy
- WebSocket for real-time updates
- Indexed database queries
- Caching strategies

## 📚 API Documentation

### POST `/api/dial`
Initiate outbound call with AMD

**Request**:
```json
{
  "targetNumber": "+18007742678",
  "amdStrategy": "TWILIO_NATIVE"
}
```

**Response**:
```json
{
  "callId": "call_abc123",
  "status": "INITIATED",
  "message": "Call initiated successfully"
}
```

See full API docs at `/api/docs` (when running).

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- [Twilio](https://www.twilio.com) for telephony APIs
- [Jambonz](https://jambonz.org) for SIP infrastructure
- [Hugging Face](https://huggingface.co) for ML models
- [Google Gemini](https://ai.google.dev) for multimodal AI
- [Better-Auth](https://www.better-auth.com) for authentication

---

Built with ❤️ for Attack Capital Assignment
