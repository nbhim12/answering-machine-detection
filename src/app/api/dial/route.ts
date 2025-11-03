import { NextRequest, NextResponse } from 'next/server';
import Twilio from 'twilio';
import { prisma } from '@/lib/prisma';
import { dialRequestSchema } from '@/lib/validations';
import { AmdStrategy, CallStatus } from '@prisma/client';
import { env } from '@/lib/env';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = dialRequestSchema.parse(body);

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          name: 'Test User',
        },
      });
    }

    const twilioClient = Twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);

    const call = await prisma.call.create({
      data: {
        userId: user.id,
        targetNumber: validatedData.targetNumber,
        amdStrategy: validatedData.amdStrategy,
        status: CallStatus.INITIATED,
        dialedAt: new Date(),
      },
    });

    const callParams = buildTwilioCallParams(
      validatedData.targetNumber,
      validatedData.amdStrategy,
      call.id
    );

    const twilioCall = await twilioClient.calls.create(callParams as never);

    await prisma.call.update({
      where: { id: call.id },
      data: {
        twilioSid: twilioCall.sid,
        status: CallStatus.RINGING,
      },
    });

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

function buildTwilioCallParams(
  targetNumber: string,
  strategy: AmdStrategy,
  callId: string
): Record<string, unknown> {
  const baseParams: Record<string, unknown> = {
    to: targetNumber,
    from: env.TWILIO_PHONE_NUMBER!,
    statusCallback: `${env.TWILIO_STATUS_CALLBACK_URL}?callId=${callId}`,
    statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
    statusCallbackMethod: 'POST',
  };

  return {
    ...baseParams,
    machineDetection: 'Enable',
    url: `${env.TWILIO_AMD_CALLBACK_URL}?callId=${callId}&strategy=${strategy}`,
    method: 'POST',
  };
}
