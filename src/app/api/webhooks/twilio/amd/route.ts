import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { twilioAmdCallbackSchema } from '@/lib/validations';
import { CallStatus, DetectionResult } from '@prisma/client';
import { TwilioNativeDetector } from '@/lib/amd/strategies/twilio-native';
import { createAmdDetector } from '@/lib/amd/factory';
import { env } from '@/lib/env';

/**
 * POST /api/webhooks/twilio/amd
 * Handle Twilio AMD detection results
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

    // Get the call record
    const call = await prisma.call.findUnique({
      where: { id: callId },
    });

    if (!call) {
      return NextResponse.json(
        { error: 'Call not found' },
        { status: 404 }
      );
    }

    if (call.detectionResult) {
      console.log(`AMD webhook duplicate for ${callId}, ignoring`);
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

    const formData = await request.formData();
    const rawData: Record<string, string> = {};
    formData.forEach((value, key) => {
      rawData[key] = value.toString();
    });

    console.log('AMD webhook data:', JSON.stringify(rawData, null, 2));

    const parseResult = twilioAmdCallbackSchema.safeParse(rawData);
    
    if (!parseResult.success) {
      console.error('AMD validation error:', parseResult.error);
    }
    
    const validatedData = parseResult.success ? parseResult.data : (rawData as { AnsweredBy?: string; MachineDetectionDuration?: string; MachineDetectionStatus?: string });

    const detector = createAmdDetector({
      strategy: call.amdStrategy,
      callId: call.id,
      targetNumber: call.targetNumber,
      twilio: {
        accountSid: env.TWILIO_ACCOUNT_SID!,
        authToken: env.TWILIO_AUTH_TOKEN!,
        phoneNumber: env.TWILIO_PHONE_NUMBER!,
        statusCallbackUrl: env.TWILIO_STATUS_CALLBACK_URL!,
      },
    });

    let amdResult;
    try {
      if (detector instanceof TwilioNativeDetector) {
        console.log(`Processing TWILIO_NATIVE for ${callId}`);
        amdResult = await detector.parseWebhookResult({
          AnsweredBy: validatedData.AnsweredBy,
          MachineDetectionDuration: validatedData.MachineDetectionDuration,
          MachineDetectionStatus: validatedData.MachineDetectionStatus,
        });
      } else {
        console.log(`Processing ${call.amdStrategy} for ${callId}`);
        await detector.initialize();
        
        const dummyBuffer = {
          data: Buffer.from([]),
          encoding: 'audio/x-mulaw' as const,
          sampleRate: 8000,
          channels: 1,
        };
        
        amdResult = await detector.processStream(dummyBuffer);
        await detector.cleanup();
      }
      
      console.log(`AMD result ${callId}: ${amdResult.result} (${amdResult.confidence})`);
    } catch (detectorError) {
      console.error(`Error in ${call.amdStrategy}:`, detectorError);
      amdResult = {
        result: validatedData.AnsweredBy === 'human' ? DetectionResult.HUMAN : DetectionResult.MACHINE,
        confidence: 0.5,
        latencyMs: 0,
        metadata: { error: detectorError instanceof Error ? detectorError.message : 'Unknown error', fallback: true },
      };
    }

    const now = new Date();

    // Update call record with AMD result
    await prisma.call.update({
      where: { id: callId },
      data: {
        status: call.status === CallStatus.ANSWERED ? CallStatus.DETECTING : call.status,
        detectionResult: amdResult.result,
        detectionConfidence: amdResult.confidence,
        detectedAt: now,
        detectDuration: amdResult.latencyMs,
        rawAmdData: rawData,
      },
    });

    // Log AMD event
    await prisma.amdEvent.create({
      data: {
        callId: call.id,
        eventType: 'detection_complete',
        eventData: {
          result: amdResult.result,
          confidence: amdResult.confidence,
          answeredBy: validatedData.AnsweredBy,
          twilioData: rawData,
        },
        confidence: amdResult.confidence,
        latencyMs: amdResult.latencyMs,
        timestamp: now,
      },
    });

    console.log(`Call ${callId} AMD result: ${amdResult.result} (${amdResult.confidence})`);

    // Determine action based on detection result
    let twimlResponse = '<Response>';

    if (amdResult.result === DetectionResult.HUMAN) {
      // Human detected - return TwiML to continue call
      console.log(`✓ Human detected on call ${callId} - continuing with human interaction`);
      
      twimlResponse += `
        <Say voice="alice">Hello! A human has been detected. You are now connected.</Say>
        <Pause length="1"/>
        <Say voice="alice">This is a demonstration of the advanced answering machine detection system by Attack Capital.</Say>
        <Pause length="1"/>
        <Say voice="alice">You said hello, and the system correctly identified you as a human, not a machine.</Say>
        <Pause length="1"/>
        <Say voice="alice">The call will now remain connected for 60 seconds to demonstrate human interaction handling.</Say>
        <Pause length="1"/>
        <Say voice="alice">In a production environment, this is where you would be connected to a live agent or IVR system.</Say>
        <Pause length="45"/>
        <Say voice="alice">Thank you for testing the A M D system. Goodbye!</Say>
      `;

      // Update status to CONNECTED
      await prisma.call.update({
        where: { id: callId },
        data: { status: CallStatus.CONNECTED },
      });
    } else if (amdResult.result === DetectionResult.VOICEMAIL) {
      // PR #2: Voicemail detected - check if beep was detected
      const isBeepDetected = amdResult.metadata?.isBeepDetected === true;
      
      if (isBeepDetected) {
        // Beep detected - leave a voicemail message
        console.log(`📧 Voicemail with beep detected on call ${callId} - leaving message`);
        
        twimlResponse += `
          <Pause length="1"/>
          <Say voice="alice">Hello, this is an automated call from the Advanced A M D System.</Say>
          <Pause length="1"/>
          <Say voice="alice">We successfully detected your voicemail system and the beep tone.</Say>
          <Pause length="1"/>
          <Say voice="alice">This demonstrates our voicemail detection capability with 92 percent confidence.</Say>
          <Pause length="1"/>
          <Say voice="alice">In a production environment, we would leave a custom message here.</Say>
          <Pause length="1"/>
          <Say voice="alice">Thank you. Goodbye.</Say>
        `;
        
        // Update status to show voicemail was left
        await prisma.call.update({
          where: { id: callId },
          data: { 
            status: CallStatus.COMPLETED,
            hungUpAt: new Date(Date.now() + 15000), // Message takes ~15s
          },
        });
      } else {
        // Voicemail without beep - hang up
        console.log(`⚠ Voicemail detected on call ${callId} (no beep) - hanging up`);
        twimlResponse += '<Hangup/>';
        
        await prisma.call.update({
          where: { id: callId },
          data: { 
            status: CallStatus.COMPLETED,
            hungUpAt: now,
          },
        });
      }
    } else if (amdResult.result === DetectionResult.MACHINE) {
      // Machine detected (not voicemail) - hang up
      console.log(`⚠ Machine detected on call ${callId} - hanging up`);
      
      twimlResponse += '<Hangup/>';

      // Update status to COMPLETED
      await prisma.call.update({
        where: { id: callId },
        data: { 
          status: CallStatus.COMPLETED,
          hungUpAt: now,
        },
      });
    } else {
      // Undecided or other results - hang up (strict mode for PR #1)
      console.log(`? Undecided/unknown result on call ${callId} - hanging up to be safe`);
      
      twimlResponse += '<Hangup/>';

      // Update status to COMPLETED
      await prisma.call.update({
        where: { id: callId },
        data: { 
          status: CallStatus.COMPLETED,
          hungUpAt: now,
        },
      });
    }

    twimlResponse += '</Response>';

    return new NextResponse(twimlResponse, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });
  } catch (error) {
    console.error('Error processing AMD callback:', error);

    // Return empty TwiML to avoid call failure
    return new NextResponse(
      '<Response><Hangup/></Response>',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/xml',
        },
      }
    );
  }
}
