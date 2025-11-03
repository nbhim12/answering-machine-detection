import { z } from 'zod';
import { AmdStrategy, CallStatus, DetectionResult } from '@prisma/client';

/**
 * PR #2: AMD Configuration Options Schema
 */
export const amdConfigOptionsSchema = z.object({
  leaveVoicemailOnBeep: z.boolean().optional().default(true),
  detectionTimeout: z.number().min(1000).max(10000).optional().default(5000),
  confidenceThreshold: z.number().min(0).max(1).optional().default(0.7),
  voicemailMessage: z.string().optional(),
  retryOnUndecided: z.boolean().optional().default(false),
  undecidedBehavior: z.enum(['treat_as_human', 'treat_as_machine', 'hang_up']).optional().default('hang_up'),
}).optional();

export type AmdConfigOptions = z.infer<typeof amdConfigOptionsSchema>;

/**
 * Dial request validation schema (PR #2: Enhanced with options)
 */
export const dialRequestSchema = z.object({
  targetNumber: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  amdStrategy: z.nativeEnum(AmdStrategy),
  options: amdConfigOptionsSchema,
});

export type DialRequest = z.infer<typeof dialRequestSchema>;

/**
 * Dial response schema
 */
export const dialResponseSchema = z.object({
  callId: z.string(),
  status: z.nativeEnum(CallStatus),
  message: z.string(),
  twilioSid: z.string().optional(),
});

export type DialResponse = z.infer<typeof dialResponseSchema>;

/**
 * Twilio status callback schema
 */
export const twilioStatusCallbackSchema = z.object({
  CallSid: z.string(),
  AccountSid: z.string(),
  From: z.string(),
  To: z.string(),
  CallStatus: z.string(),
  ApiVersion: z.string(),
  Direction: z.string(),
  ForwardedFrom: z.string().optional(),
  CallerName: z.string().optional(),
  Duration: z.string().optional(),
  Timestamp: z.string().optional(),
});

export type TwilioStatusCallback = z.infer<typeof twilioStatusCallbackSchema>;

/**
 * Twilio AMD callback schema
 * Note: CallStatus may not be present in AMD-specific callbacks
 */
export const twilioAmdCallbackSchema = z.object({
  CallSid: z.string(),
  AccountSid: z.string(),
  AnsweredBy: z.enum(['human', 'machine_start', 'machine_end_beep', 'machine_end_silence', 'machine_end_other', 'fax', 'unknown']).optional(),
  MachineDetectionDuration: z.string().optional(),
  MachineDetectionStatus: z.string().optional(),
  CallStatus: z.string().optional(), // Made optional as it may not be in AMD callbacks
  From: z.string().optional(),
  To: z.string().optional(),
  Direction: z.string().optional(),
});

export type TwilioAmdCallback = z.infer<typeof twilioAmdCallbackSchema>;

/**
 * Call update data
 */
export const callUpdateSchema = z.object({
  status: z.nativeEnum(CallStatus).optional(),
  detectionResult: z.nativeEnum(DetectionResult).optional(),
  detectionConfidence: z.number().min(0).max(1).optional(),
  answeredAt: z.date().optional(),
  detectedAt: z.date().optional(),
  hungUpAt: z.date().optional(),
  ringDuration: z.number().optional(),
  detectDuration: z.number().optional(),
  totalDuration: z.number().optional(),
  errorMessage: z.string().optional(),
  rawAmdData: z.any().optional(),
});

export type CallUpdate = z.infer<typeof callUpdateSchema>;
