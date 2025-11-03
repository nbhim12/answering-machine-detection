import Twilio from 'twilio';
import { AmdStrategy, DetectionResult } from '@prisma/client';
import { BaseAmdDetector } from './base';
import { AudioBuffer, AmdDetectionResult } from '../types';

/**
 * Twilio Native AMD Detector (Strategy 1 - Baseline)
 * Uses Twilio's built-in machine detection
 * 
 * @see https://www.twilio.com/docs/voice/answering-machine-detection
 */
export class TwilioNativeDetector extends BaseAmdDetector {
  private twilioClient!: Twilio.Twilio;

  get strategy(): AmdStrategy {
    return AmdStrategy.TWILIO_NATIVE;
  }

  async initialize(): Promise<void> {
    if (!this.config.twilio) {
      throw new Error('Twilio configuration is required');
    }

    this.twilioClient = Twilio(
      this.config.twilio.accountSid,
      this.config.twilio.authToken
    );

    this.initialized = true;

    await this.emitEvent({
      eventType: 'audio_chunk_received',
      eventData: { message: 'Twilio Native AMD initialized' },
    });
  }

  /**
   * For Twilio Native, AMD happens server-side during call creation
   * This method is primarily for webhook processing
   */
  async processStream(audioBuffer: AudioBuffer): Promise<AmdDetectionResult> {
    this.ensureInitialized();

    const startTime = Date.now();

    await this.emitEvent({
      eventType: 'audio_chunk_received',
      eventData: {
        bufferSize: audioBuffer.data.length,
        encoding: audioBuffer.encoding,
        sampleRate: audioBuffer.sampleRate,
      },
    });

    // Twilio Native AMD is handled via webhooks
    // This is a placeholder for stream processing
    // In practice, you'll process AMD results from StatusCallback webhooks
    
    const result: AmdDetectionResult = {
      result: DetectionResult.UNDECIDED,
      confidence: 0.5,
      latencyMs: Date.now() - startTime,
      metadata: {
        strategy: 'twilio_native',
        note: 'AMD result should come from webhook callback',
      },
    };

    await this.emitEvent({
      eventType: 'detection_complete',
      eventData: result as unknown as Record<string, unknown>,
      confidence: result.confidence,
      latencyMs: result.latencyMs,
    });

    return result;
  }

  /**
   * Parse Twilio AMD webhook result (PR #2: Enhanced machine/voicemail detection)
   * Called when receiving StatusCallback from Twilio
   */
  async parseWebhookResult(webhookData: {
    AnsweredBy?: string;
    MachineDetectionDuration?: string;
    MachineDetectionStatus?: string;
  }): Promise<AmdDetectionResult> {
    const startTime = Date.now();

    let result: DetectionResult;
    let confidence: number;
    const detectionDuration = parseInt(webhookData.MachineDetectionDuration || '0', 10);

    // PR #2: Improved mapping with differentiation between machine types
    switch (webhookData.AnsweredBy) {
      case 'human':
        result = DetectionResult.HUMAN;
        // Higher confidence for longer detection times (more audio analyzed)
        confidence = detectionDuration > 3000 ? 0.90 : 0.85;
        break;

      case 'machine_end_beep':
        // Beep detected = likely voicemail ready to record
        result = DetectionResult.VOICEMAIL;
        confidence = 0.92; // Very high confidence - beep is strong indicator
        break;

      case 'machine_end_silence':
        // Silence after greeting = likely voicemail
        result = DetectionResult.VOICEMAIL;
        confidence = 0.85; // High confidence
        break;

      case 'machine_start':
        // Detected machine but didn't wait for full greeting
        result = DetectionResult.MACHINE;
        confidence = 0.75; // Lower confidence - early detection
        break;

      case 'machine_end_other':
        // Machine detected but unclear if voicemail or other
        result = DetectionResult.MACHINE;
        confidence = 0.70; // Lower confidence - ambiguous
        break;

      case 'fax':
        result = DetectionResult.FAX;
        confidence = 0.95; // Very high - fax tones are distinctive
        break;

      case 'unknown':
        // Could not determine - might be poor audio quality
        result = DetectionResult.UNDECIDED;
        confidence = 0.40; // Low confidence
        break;

      default:
        result = DetectionResult.UNDECIDED;
        confidence = 0.50;
        break;
    }

    // Adjust confidence based on detection duration
    // Longer detection = more data = higher confidence (up to +5%)
    if (detectionDuration > 2000 && result !== DetectionResult.UNDECIDED) {
      confidence = Math.min(0.98, confidence + 0.05);
    }

    const detectionResult: AmdDetectionResult = {
      result,
      confidence,
      latencyMs: detectionDuration || (Date.now() - startTime),
      metadata: {
        answeredBy: webhookData.AnsweredBy,
        detectionDuration: webhookData.MachineDetectionDuration,
        detectionStatus: webhookData.MachineDetectionStatus,
        isBeepDetected: webhookData.AnsweredBy === 'machine_end_beep',
        detectionType: this.categorizeDetection(webhookData.AnsweredBy),
      },
    };

    await this.emitEvent({
      eventType: 'detection_complete',
      eventData: detectionResult as unknown as Record<string, unknown>,
      confidence: detectionResult.confidence,
      latencyMs: detectionResult.latencyMs,
    });

    return detectionResult;
  }

  /**
   * Categorize detection type for better analytics
   */
  private categorizeDetection(answeredBy?: string): string {
    switch (answeredBy) {
      case 'machine_end_beep':
        return 'voicemail_with_beep';
      case 'machine_end_silence':
        return 'voicemail_silent';
      case 'machine_start':
        return 'machine_early';
      case 'machine_end_other':
        return 'machine_ambiguous';
      case 'fax':
        return 'fax_machine';
      case 'human':
        return 'live_person';
      default:
        return 'unknown';
    }
  }

  async cleanup(): Promise<void> {
    // No specific cleanup needed for Twilio Native
    this.initialized = false;
  }
}
