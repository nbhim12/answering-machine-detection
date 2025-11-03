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
      eventData: result,
      confidence: result.confidence,
      latencyMs: result.latencyMs,
    });

    return result;
  }

  /**
   * Parse Twilio AMD webhook result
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

    // Map Twilio's AnsweredBy values to our DetectionResult enum
    switch (webhookData.AnsweredBy) {
      case 'human':
        result = DetectionResult.HUMAN;
        confidence = 0.85; // Twilio Native typically 85% accurate
        break;
      case 'machine_start':
      case 'machine_end_beep':
      case 'machine_end_silence':
      case 'machine_end_other':
        result = DetectionResult.MACHINE;
        confidence = 0.80;
        break;
      case 'fax':
        result = DetectionResult.FAX;
        confidence = 0.90;
        break;
      case 'unknown':
      default:
        result = DetectionResult.UNDECIDED;
        confidence = 0.50;
        break;
    }

    const detectionResult: AmdDetectionResult = {
      result,
      confidence,
      latencyMs: Date.now() - startTime,
      metadata: {
        answeredBy: webhookData.AnsweredBy,
        detectionDuration: webhookData.MachineDetectionDuration,
        detectionStatus: webhookData.MachineDetectionStatus,
      },
    };

    await this.emitEvent({
      eventType: 'detection_complete',
      eventData: detectionResult,
      confidence: detectionResult.confidence,
      latencyMs: detectionResult.latencyMs,
    });

    return detectionResult;
  }

  async cleanup(): Promise<void> {
    // No specific cleanup needed for Twilio Native
    this.initialized = false;
  }
}
