import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { twilioStatusCallbackSchema } from '@/lib/validations';
import { CallStatus, Prisma } from '@prisma/client';

/**
 * POST /api/webhooks/twilio/status
 * Handle Twilio call status updates
 */
export async function POST(request: NextRequest) {
  try {
    // Get callId from query params
    const searchParams = request.nextUrl.searchParams;
    const callId = searchParams.get('callId');

    if (!callId) {
      return NextResponse.json(
        { error: 'Missing callId parameter' },
        { status: 400 }
      );
    }

    // Parse form data from Twilio
    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    // Validate the callback data
    const validatedData = twilioStatusCallbackSchema.parse(data);

    // Map Twilio call status to our CallStatus enum
    const status = mapTwilioStatus(validatedData.CallStatus);

    // Prepare update data
    const updateData: {
      status: CallStatus;
      answeredAt?: Date;
      hungUpAt?: Date;
      totalDuration?: number;
    } = {
      status,
    };

    // Track timing
    const now = new Date();
    if (status === CallStatus.ANSWERED) {
      updateData.answeredAt = now;
    } else if (status === CallStatus.COMPLETED) {
      updateData.hungUpAt = now;
      if (validatedData.Duration) {
        updateData.totalDuration = parseInt(validatedData.Duration, 10);
      }
    }

    // Update call record
    const call = await prisma.call.update({
      where: { id: callId },
      data: updateData,
    });

    // Log event
    const eventData: Prisma.InputJsonObject = {
      status: validatedData.CallStatus,
      twilioData: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, String(v)])
      ),
    };

    await prisma.amdEvent.create({
      data: {
        callId: call.id,
        eventType: 'status_update',
        eventData,
        timestamp: now,
      },
    });

    console.log(`Call ${callId} status updated to ${status}`);

    // Return TwiML response (empty response is fine)
    return new NextResponse(
      '<Response></Response>',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/xml',
        },
      }
    );
  } catch (error) {
    console.error('Error processing status callback:', error);

    return new NextResponse(
      '<Response></Response>',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/xml',
        },
      }
    );
  }
}

/**
 * Map Twilio call status to our CallStatus enum
 */
function mapTwilioStatus(twilioStatus: string): CallStatus {
  const statusMap: Record<string, CallStatus> = {
    'queued': CallStatus.INITIATED,
    'initiated': CallStatus.INITIATED,
    'ringing': CallStatus.RINGING,
    'in-progress': CallStatus.IN_PROGRESS,
    'answered': CallStatus.ANSWERED,
    'completed': CallStatus.COMPLETED,
    'failed': CallStatus.FAILED,
    'busy': CallStatus.BUSY,
    'no-answer': CallStatus.NO_ANSWER,
    'canceled': CallStatus.CANCELLED,
  };

  return statusMap[twilioStatus] || CallStatus.FAILED;
}
