import { AmdStrategy } from '@prisma/client';
import {
  IAmdDetector,
  AmdDetectorConfig,
  AudioBuffer,
  AmdDetectionResult,
  AmdEventHandler,
  AmdEvent,
} from '../types';

/**
 * Base class for AMD detectors
 * Provides common functionality and event handling
 */
export abstract class BaseAmdDetector implements IAmdDetector {
  protected config: AmdDetectorConfig;
  protected eventHandlers: AmdEventHandler[] = [];
  protected initialized: boolean = false;

  constructor(config: AmdDetectorConfig) {
    this.config = config;
  }

  abstract get strategy(): AmdStrategy;
  abstract initialize(): Promise<void>;
  abstract processStream(audioBuffer: AudioBuffer): Promise<AmdDetectionResult>;
  abstract cleanup(): Promise<void>;

  /**
   * Register an event handler
   */
  on(handler: AmdEventHandler): void {
    this.eventHandlers.push(handler);
  }

  /**
   * Emit an event to all registered handlers
   */
  protected async emitEvent(event: Omit<AmdEvent, 'callId' | 'timestamp'>): Promise<void> {
    const fullEvent: AmdEvent = {
      ...event,
      callId: this.config.callId,
      timestamp: new Date(),
    };

    await Promise.all(this.eventHandlers.map((handler) => handler(fullEvent)));
  }

  /**
   * Ensure detector is initialized
   */
  protected ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error(`${this.strategy} detector not initialized. Call initialize() first.`);
    }
  }
}
