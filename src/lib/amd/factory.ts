import { AmdStrategy } from '@prisma/client';
import { IAmdDetector, AmdDetectorConfig } from './types';
import { TwilioNativeDetector } from './strategies/twilio-native';
import { JambonzDetector } from './strategies/jambonz';
import { HuggingFaceDetector } from './strategies/huggingface';
import { GeminiFlashDetector } from './strategies/gemini-flash';

export function createAmdDetector(config: AmdDetectorConfig): IAmdDetector {
  switch (config.strategy) {
    case AmdStrategy.TWILIO_NATIVE:
      if (!config.twilio) {
        throw new Error('Twilio configuration is required for TWILIO_NATIVE strategy');
      }
      return new TwilioNativeDetector(config);

    case AmdStrategy.JAMBONZ:
      return new JambonzDetector(config);

    case AmdStrategy.HUGGINGFACE:
      return new HuggingFaceDetector(config);

    case AmdStrategy.GEMINI_FLASH:
      return new GeminiFlashDetector(config);

    default:
      throw new Error(`Unsupported AMD strategy: ${config.strategy}`);
  }
}

export function getAvailableStrategies(): AmdStrategy[] {
  const strategies: AmdStrategy[] = [];

  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    strategies.push(AmdStrategy.TWILIO_NATIVE);
  }

  if (process.env.JAMBONZ_API_URL && process.env.JAMBONZ_API_KEY) {
    strategies.push(AmdStrategy.JAMBONZ);
  }

  if (process.env.HUGGINGFACE_API_TOKEN && process.env.PYTHON_SERVICE_URL) {
    strategies.push(AmdStrategy.HUGGINGFACE);
  }

  if (process.env.GEMINI_API_KEY) {
    strategies.push(AmdStrategy.GEMINI_FLASH);
  }

  return strategies;
}
