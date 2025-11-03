import { NextRequest, NextResponse } from 'next/server';
import Twilio from 'twilio';
import { prisma } from '@/lib/prisma';
import { dialRequestSchema } from '@/lib/validations';
import { AmdStrategy, CallStatus } from '@prisma/client';
import { env } from '@/lib/env';

/**
 * POST /api/dial
 * Initiate an outbound call with AMD detection
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = dialRequestSchema.parse(body);

    // TODO: Add authentication check
    // For now, create a test user if none exists
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          name: 'Test User',
        },
      });
    }

    // Initialize Twilio client
    const twilioClient = Twilio(
      env.TWILIO_ACCOUNT_SID,
      env.TWILIO_AUTH_TOKEN
    );

    // Create call record in database
    const call = await prisma.call.create({
      data: {
        userId: user.id,
        targetNumber: validatedData.targetNumber,
        amdStrategy: validatedData.amdStrategy,
        status: CallStatus.INITIATED,
        dialedAt: new Date(),
      },
    });

    // Prepare Twilio call parameters based on AMD strategy
    const callParams = buildTwilioCallParams(
      validatedData.targetNumber,
      validatedData.amdStrategy,
      call.id
    );

    // Initiate the call
    const twilioCall = await twilioClient.calls.create(callParams as any);

    // Update call record with Twilio SID
    await prisma.call.update({
      where: { id: call.id },
      data: {
        twilioSid: twilioCall.sid,
        status: CallStatus.RINGING,
      },
    });

    // Log AMD event
    await prisma.amdEvent.create({
      data: {
        callId: call.id,
        eventType: 'call_initiated',
        eventData: {
          strategy: validatedData.amdStrategy,
          twilioSid: twilioCall.sid,
          targetNumber: validatedData.targetNumber,
        },
        timestamp: new Date(),
      },
    });

    return NextResponse.json(
      {
        callId: call.id,
        status: CallStatus.RINGING,
        message: 'Call initiated successfully',
        twilioSid: twilioCall.sid,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error initiating call:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: 'Failed to initiate call',
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to initiate call',
        message: 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

/**
 * Build Twilio call parameters based on AMD strategy
 */
function buildTwilioCallParams(
  targetNumber: string,
  strategy: AmdStrategy,
  callId: string
): Record<string, any> {
  const baseParams: Record<string, any> = {
    to: targetNumber,
    from: env.TWILIO_PHONE_NUMBER!,
    statusCallback: `${env.TWILIO_STATUS_CALLBACK_URL}?callId=${callId}`,
    statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
    statusCallbackMethod: 'POST',
  };

  // Configure AMD based on strategy
  switch (strategy) {
    case AmdStrategy.TWILIO_NATIVE:
      return {
        ...baseParams,
        machineDetection: 'Enable',
        // Use synchronous AMD - Twilio will wait for detection before calling our webhook
        url: `${env.TWILIO_AMD_CALLBACK_URL}?callId=${callId}`,
        method: 'POST',
      };

    case AmdStrategy.JAMBONZ:
      // TODO: Implement Jambonz SIP routing
      return {
        ...baseParams,
        twiml: `
          <Response>
            <Say voice="alice">Jambonz AMD detection is not yet implemented. Using Twilio native.</Say>
            <Pause length="30"/>
          </Response>
        `,
      };

    case AmdStrategy.HUGGINGFACE:
    case AmdStrategy.GEMINI_FLASH:
      // For ML-based strategies, we'll use Media Streams
      return {
        ...baseParams,
        twiml: `
          <Response>
            <Connect>
              <Stream url="${env.NEXT_PUBLIC_APP_URL}/api/stream?callId=${callId}&strategy=${strategy}" />
            </Connect>
          </Response>
        `,
      };

    default:
      return baseParams;
  }
}
