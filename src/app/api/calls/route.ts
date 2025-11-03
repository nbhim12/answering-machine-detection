import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const calls = await prisma.call.findMany({
      orderBy: { dialedAt: 'desc' },
      take: 100,
      select: {
        id: true,
        targetNumber: true,
        amdStrategy: true,
        status: true,
        detectionResult: true,
        detectionConfidence: true,
        detectDuration: true,
        dialedAt: true,
        detectedAt: true,
      },
    });

    return NextResponse.json(calls, { status: 200 });
  } catch (error) {
    console.error('Error fetching calls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch calls' },
      { status: 500 }
    );
  }
}
