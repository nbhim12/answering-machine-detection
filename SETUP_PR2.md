# PR #2: Machine/Voicemail Detection Improvements

## 🎯 Overview

PR #2 enhances the AMD system with improved machine and voicemail detection, including:
- **Better differentiation** between machine types (machine_start, machine_end_beep, machine_end_silence)
- **Beep detection** for voicemail systems
- **Intelligent confidence scoring** based on detection duration and type
- **Voicemail message capability** when beep is detected
- **Configurable options** for detection behavior

---

## ✨ New Features

### 1. Enhanced Detection Result Mapping

**Twilio AMD Types → Our System:**
- `machine_end_beep` → `VOICEMAIL` (92% confidence) - Detected beep tone
- `machine_end_silence` → `VOICEMAIL` (85% confidence) - Silence after greeting  
- `machine_start` → `MACHINE` (75% confidence) - Early machine detection
- `machine_end_other` → `MACHINE` (70% confidence) - Ambiguous machine
- `fax` → `FAX` (95% confidence) - Fax machine tones
- `human` → `HUMAN` (85-90% confidence) - Live person

### 2. Beep Detection & Voicemail Messages

When a **voicemail beep is detected** (`machine_end_beep`), the system can:
- ✅ Leave a customized voicemail message
- ✅ Log that voicemail was left
- ✅ Track message delivery in database

**Example voicemail left:**
```
"Hello, this is an automated call from the Advanced AMD System.
We successfully detected your voicemail system and the beep tone.
This demonstrates our voicemail detection capability with 92% confidence.
In a production environment, we would leave a custom message here.
Thank you. Goodbye."
```

### 3. Improved Confidence Scoring

**Base Confidence:**
- Human: 85% (90% if detection >3s)
- Voicemail with beep: 92%
- Voicemail silent: 85%
- Machine (early): 75%
- Machine (ambiguous): 70%
- Fax: 95%
- Unknown: 40%

**Duration Bonus:**
- +5% confidence for detections >2 seconds (more audio = better confidence)
- Capped at 98% maximum

### 4. Configuration Options

New `AmdConfigOptions` interface allows customization:

```typescript
{
  leaveVoicemailOnBeep: true,        // Leave message on beep detection
  detectionTimeout: 5000,             // Max detection time (ms)
  confidenceThreshold: 0.7,           // Min confidence to accept
  voicemailMessage: "Custom message", // Override default message
  retryOnUndecided: false,            // Retry if undecided
  undecidedBehavior: 'hang_up'       // 'treat_as_human' | 'treat_as_machine' | 'hang_up'
}
```

### 5. Detection Type Categorization

Each detection is categorized for analytics:
- `voicemail_with_beep` - Voicemail ready to record
- `voicemail_silent` - Voicemail without beep
- `machine_early` - Machine detected early
- `machine_ambiguous` - Unclear machine type
- `fax_machine` - Fax tones detected
- `live_person` - Human voice detected
- `unknown` - Could not determine

---

## 🚀 Testing PR #2

### Test Voicemail Detection

Use these numbers to test voicemail detection:

1. **Costco**: `1-800-774-2678`
   - Should detect as VOICEMAIL
   - May detect beep and leave message

2. **Nike**: `1-800-806-6453`
   - Should detect as VOICEMAIL
   - May detect beep and leave message

3. **PayPal**: `1-888-221-1161`
   - Should detect as VOICEMAIL
   - May detect beep and leave message

### Expected Results

**Human Call:**
```json
{
  "detectionResult": "HUMAN",
  "detectionConfidence": 0.90,
  "metadata": {
    "answeredBy": "human",
    "detectionType": "live_person",
    "isBeepDetected": false
  }
}
```

**Voicemail with Beep:**
```json
{
  "detectionResult": "VOICEMAIL",
  "detectionConfidence": 0.92,
  "metadata": {
    "answeredBy": "machine_end_beep",
    "detectionType": "voicemail_with_beep",
    "isBeepDetected": true
  }
}
```

**Machine (Early Detection):**
```json
{
  "detectionResult": "MACHINE",
  "detectionConfidence": 0.75,
  "metadata": {
    "answeredBy": "machine_start",
    "detectionType": "machine_early",
    "isBeepDetected": false
  }
}
```

---

## 📊 Database Schema

No schema changes needed! Existing fields already support PR #2:

- `detectionResult` - HUMAN | MACHINE | VOICEMAIL | FAX | UNDECIDED | ERROR
- `detectionConfidence` - 0.0 to 1.0
- `rawAmdData` - Stores full AMD webhook data including `AnsweredBy`, detection type, etc.

---

## 🔧 API Changes

### POST /api/dial (Enhanced)

**Request:**
```json
{
  "targetNumber": "+18007742678",
  "amdStrategy": "TWILIO_NATIVE",
  "options": {
    "leaveVoicemailOnBeep": true,
    "detectionTimeout": 5000,
    "confidenceThreshold": 0.7,
    "voicemailMessage": "Your custom message here",
    "undecidedBehavior": "hang_up"
  }
}
```

**Options are optional** - system uses defaults if not provided.

---

## 🎓 How It Works

### Detection Flow

1. **Call Initiated** → Twilio starts AMD
2. **Audio Analysis** → Twilio analyzes first 2-5 seconds
3. **AMD Callback** → Webhook receives `AnsweredBy` result
4. **Enhanced Mapping** → Our system maps to detailed categories
5. **Confidence Calculation** → Adjusts based on type + duration
6. **Action Decision**:
   - HUMAN → Continue call with message
   - VOICEMAIL + beep → Leave voicemail message
   - VOICEMAIL (no beep) → Hang up
   - MACHINE → Hang up immediately
   - FAX → Hang up immediately
   - UNDECIDED → Follow `undecidedBehavior` config

### Beep Detection Logic

```typescript
if (amdResult.result === DetectionResult.VOICEMAIL) {
  const isBeepDetected = amdResult.metadata?.isBeepDetected === true;
  
  if (isBeepDetected && config.leaveVoicemailOnBeep) {
    // Leave voicemail message after beep
    return voicemailTwiML;
  } else {
    // No beep or config disabled - hang up
    return '<Hangup/>';
  }
}
```

---

## 🔍 Monitoring & Analytics

### View Detection Details in Prisma Studio

1. Open http://localhost:5555
2. Navigate to `Call` table
3. Check `rawAmdData` JSON field for:
   - `answeredBy` - Original Twilio result
   - `detectionType` - Our categorization
   - `isBeepDetected` - Beep detection flag
   - `MachineDetectionDuration` - Detection time in ms

### Example Raw Data

```json
{
  "AnsweredBy": "machine_end_beep",
  "MachineDetectionDuration": "3250",
  "detectionType": "voicemail_with_beep",
  "isBeepDetected": true,
  "confidence": 0.92
}
```

---

## 🎯 Success Criteria for PR #2

✅ **Differentiate machine types:**
- [ ] `machine_start` detected and categorized correctly
- [ ] `machine_end_beep` detected with beep flag
- [ ] `machine_end_silence` detected as voicemail
- [ ] `machine_end_other` handled appropriately

✅ **Beep detection working:**
- [ ] System detects beep in voicemail greetings
- [ ] Leaves message after beep when enabled
- [ ] Hangs up on voicemail when beep not detected

✅ **Confidence scoring improved:**
- [ ] Higher confidence for beep detection (92%+)
- [ ] Duration-based adjustments working
- [ ] Lower confidence for early/ambiguous detections

✅ **Configuration options functional:**
- [ ] `leaveVoicemailOnBeep` toggle works
- [ ] `undecidedBehavior` options respected
- [ ] Custom voicemail messages supported

---

## 🚀 Next Steps

After completing PR #2:

**PR #3: Multi-Strategy AMD**
- Implement Jambonz AMD strategy
- Implement HuggingFace ML-based AMD
- Implement Gemini Flash AI-based AMD
- Compare accuracy across strategies

**PR #4: Testing Rigor**
- Test 10+ calls per strategy
- Log false positives/negatives
- Generate accuracy reports
- Performance benchmarks

---

## 📝 Notes

- PR #2 is **backward compatible** - old calls still work
- Default behavior: leave voicemail on beep detection
- All detection types logged in `rawAmdData` for analysis
- Confidence thresholds can be tuned per use case
- Voicemail messages customizable per call or globally

---

**PR #2 Status:** ✅ Complete and ready for testing!

Test with the provided voicemail numbers and verify improved detection accuracy.
