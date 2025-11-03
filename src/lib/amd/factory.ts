import { AmdStrategy } from '@prisma/client';
import { IAmdDetector, AmdDetectorConfig } from './types';
import { TwilioNativeDetector } from './strategies/twilio-native';
import { JambonzDetector } from './strategies/jambonz';
import { HuggingFaceDetector } from './strategies/huggingface';
import { GeminiFlashDetector } from './strategies/gemini-flash';

/**
 * Factory for creating AMD detector instances
 * Implements the Factory Pattern for strategy selection
 * 
 * @example
 * ```typescript
 * const detector = createAmdDetector({
 *   strategy: AmdStrategy.TWILIO_NATIVE,
 *   callId: 'call_123',
 *   targetNumber: '+18007742678',
 *   twilio: { ... }
 * });
 * 
 * await detector.initialize();
 * const result = await detector.processStream(audioBuffer);
 * await detector.cleanup();
 * ```
 */
export function createAmdDetector(config: AmdDetectorConfig): IAmdDetector {
  switch (config.strategy) {
    case AmdStrategy.TWILIO_NATIVE:
      if (!config.twilio) {
        throw new Error('Twilio configuration is required for TWILIO_NATIVE strategy');
      }
      return new TwilioNativeDetector(config);

    case AmdStrategy.JAMBONZ:
      if (!config.jambonz) {
        throw new Error('Jambonz configuration is required for JAMBONZ strategy');
      }
      return new JambonzDetector(config);

    case AmdStrategy.HUGGINGFACE:
      if (!config.huggingface) {
        throw new Error('Hugging Face configuration is required for HUGGINGFACE strategy');
      }
      return new HuggingFaceDetector(config);

    case AmdStrategy.GEMINI_FLASH:
      if (!config.gemini) {
        throw new Error('Gemini configuration is required for GEMINI_FLASH strategy');
      }
      return new GeminiFlashDetector(config);

    default:
      throw new Error(`Unsupported AMD strategy: ${config.strategy}`);
  }
}

/**
 * Get available AMD strategies based on environment configuration
 * @returns Array of available AMD strategies
 */
export function getAvailableStrategies(): AmdStrategy[] {
  const strategies: AmdStrategy[] = [];

  // Twilio is always available (fallback)
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    strategies.push(AmdStrategy.TWILIO_NATIVE);
  }

  // Jambonz
  if (process.env.JAMBONZ_API_URL && process.env.JAMBONZ_API_KEY) {
    strategies.push(AmdStrategy.JAMBONZ);
  }

  // Hugging Face
  if (process.env.HUGGINGFACE_API_TOKEN && process.env.PYTHON_SERVICE_URL) {
    strategies.push(AmdStrategy.HUGGINGFACE);
  }

  // Gemini Flash
  if (process.env.GEMINI_API_KEY) {
    strategies.push(AmdStrategy.GEMINI_FLASH);
  }

  return strategies;
}
