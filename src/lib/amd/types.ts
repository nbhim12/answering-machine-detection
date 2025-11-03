import { AmdStrategy, DetectionResult } from '@prisma/client';

/**
 * Audio buffer representation for AMD processing
 */
export interface AudioBuffer {
  data: Buffer;
  encoding: 'audio/x-mulaw' | 'audio/x-wav' | 'audio/x-l16';
  sampleRate: number;
  channels: number;
}

/**
 * AMD Detection result with metadata
 */
export interface AmdDetectionResult {
  result: DetectionResult;
  confidence: number;
  latencyMs: number;
  metadata?: Record<string, unknown>;
}

/**
 * AMD Detector interface - all strategies must implement this
 */
export interface IAmdDetector {
  /**
   * Strategy name
   */
  readonly strategy: AmdStrategy;

  /**
   * Initialize the detector (load models, establish connections, etc.)
   */
  initialize(): Promise<void>;

  /**
   * Process audio stream and detect human vs machine
   * @param audioBuffer - Audio data to process
   * @returns Detection result with confidence score
   */
  processStream(audioBuffer: AudioBuffer): Promise<AmdDetectionResult>;

  /**
   * Process complete audio file (for batch processing)
   * @param audioFilePath - Path to audio file
   * @returns Detection result with confidence score
   */
  processFile?(audioFilePath: string): Promise<AmdDetectionResult>;

  /**
   * Cleanup resources
   */
  cleanup(): Promise<void>;
}

/**
 * PR #2: AMD Configuration Options
 */
export interface AmdConfigOptions {
  /** Whether to leave a voicemail message when beep is detected */
  leaveVoicemailOnBeep?: boolean;
  
  /** Maximum detection timeout in milliseconds (default: 5000ms) */
  detectionTimeout?: number;
  
  /** Minimum confidence threshold to accept detection (default: 0.7) */
  confidenceThreshold?: number;
  
  /** Custom voicemail message to leave (if leaveVoicemailOnBeep is true) */
  voicemailMessage?: string;
  
  /** Whether to retry detection on UNDECIDED result (default: false) */
  retryOnUndecided?: boolean;
  
  /** Treat undecided as human (conservative) or machine (aggressive) */
  undecidedBehavior?: 'treat_as_human' | 'treat_as_machine' | 'hang_up';
}

/**
 * AMD Detector configuration
 */
export interface AmdDetectorConfig {
  strategy: AmdStrategy;
  callId: string;
  targetNumber: string;
  
  /** PR #2: Configuration options for detection behavior */
  options?: AmdConfigOptions;
  
  // Strategy-specific configurations
  twilio?: {
    accountSid: string;
    authToken: string;
    phoneNumber: string;
    statusCallbackUrl: string;
  };
  
  jambonz?: {
    apiUrl: string;
    accountSid: string;
    apiKey: string;
    webhookUrl: string;
  };
  
  huggingface?: {
    apiToken: string;
    serviceUrl: string;
  };
  
  gemini?: {
    apiKey: string;
    serviceUrl?: string;
  };
}

/**
 * Event emitted during AMD processing
 */
export interface AmdEvent {
  callId: string;
  eventType: 'audio_chunk_received' | 'model_inference' | 'detection_complete' | 'error';
  eventData?: Record<string, unknown>;
  confidence?: number;
  latencyMs?: number;
  timestamp: Date;
}

/**
 * AMD Event handler callback
 */
export type AmdEventHandler = (event: AmdEvent) => void | Promise<void>;
