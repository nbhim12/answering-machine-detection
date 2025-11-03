'use client';

import { CallStatus, DetectionResult } from '@prisma/client';
import { Phone, PhoneOff, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CallStatusDisplayProps {
  callId: string;
  targetNumber: string;
  status: CallStatus;
  detectionResult?: DetectionResult | null;
  confidence?: number | null;
  dialedAt: Date;
  answeredAt?: Date | null;
  detectedAt?: Date | null;
}

export function CallStatusDisplay({
  callId,
  targetNumber,
  status,
  detectionResult,
  confidence,
  dialedAt,
  answeredAt,
  detectedAt,
}: CallStatusDisplayProps) {
  const statusConfig = getStatusConfig(status, detectionResult);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {statusConfig.icon}
            Call Status
          </span>
          <span className={cn('text-sm font-medium px-3 py-1 rounded-full', statusConfig.className)}>
            {statusConfig.label}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Call Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Call ID</p>
            <p className="font-mono">{callId.slice(0, 12)}...</p>
          </div>
          <div>
            <p className="text-muted-foreground">Target Number</p>
            <p className="font-medium">{targetNumber}</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Timeline</p>
          <div className="space-y-2 pl-4 border-l-2 border-muted">
            <TimelineEvent
              label="Dialed"
              time={dialedAt}
              active={true}
            />
            {answeredAt && (
              <TimelineEvent
                label="Answered"
                time={answeredAt}
                active={true}
              />
            )}
            {detectedAt && (
              <TimelineEvent
                label="Detected"
                time={detectedAt}
                active={true}
              />
            )}
          </div>
        </div>

        {/* Detection Result */}
        {detectionResult && (
          <div className="p-4 rounded-lg bg-muted/50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Detection Result</span>
              {confidence && (
                <span className="text-sm text-muted-foreground">
                  Confidence: {(confidence * 100).toFixed(1)}%
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {getDetectionIcon(detectionResult)}
              <span className="font-semibold text-lg">
                {getDetectionLabel(detectionResult)}
              </span>
            </div>
          </div>
        )}

        {/* Actions Based on Detection */}
        {detectionResult === DetectionResult.HUMAN && (
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-sm text-green-700 dark:text-green-400">
              ✓ Human detected! Connecting to live session...
            </p>
          </div>
        )}
        {detectionResult === DetectionResult.MACHINE && (
          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              ⚠ Voicemail/machine detected. Call will be terminated.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface TimelineEventProps {
  label: string;
  time: Date;
  active: boolean;
}

function TimelineEvent({ label, time, active }: TimelineEventProps) {
  return (
    <div className={cn('pl-4 py-1', active ? 'opacity-100' : 'opacity-50')}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-muted-foreground">
        {time.toLocaleTimeString()}
      </p>
    </div>
  );
}

function getStatusConfig(status: CallStatus, detectionResult?: DetectionResult | null) {
  if (detectionResult === DetectionResult.HUMAN) {
    return {
      label: 'Human Detected',
      icon: <CheckCircle2 className="h-5 w-5 text-green-600" />,
      className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    };
  }

  if (detectionResult === DetectionResult.MACHINE) {
    return {
      label: 'Machine Detected',
      icon: <XCircle className="h-5 w-5 text-yellow-600" />,
      className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    };
  }

  switch (status) {
    case CallStatus.INITIATED:
      return {
        label: 'Initiating',
        icon: <Loader2 className="h-5 w-5 animate-spin text-blue-600" />,
        className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      };
    case CallStatus.RINGING:
      return {
        label: 'Ringing',
        icon: <Phone className="h-5 w-5 animate-pulse text-blue-600" />,
        className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      };
    case CallStatus.ANSWERED:
    case CallStatus.DETECTING:
      return {
        label: 'Detecting',
        icon: <Loader2 className="h-5 w-5 animate-spin text-purple-600" />,
        className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      };
    case CallStatus.CONNECTED:
      return {
        label: 'Connected',
        icon: <CheckCircle2 className="h-5 w-5 text-green-600" />,
        className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      };
    case CallStatus.COMPLETED:
      return {
        label: 'Completed',
        icon: <PhoneOff className="h-5 w-5 text-gray-600" />,
        className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
      };
    case CallStatus.FAILED:
      return {
        label: 'Failed',
        icon: <XCircle className="h-5 w-5 text-red-600" />,
        className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      };
    case CallStatus.NO_ANSWER:
      return {
        label: 'No Answer',
        icon: <AlertCircle className="h-5 w-5 text-orange-600" />,
        className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      };
    case CallStatus.BUSY:
      return {
        label: 'Busy',
        icon: <PhoneOff className="h-5 w-5 text-orange-600" />,
        className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      };
    default:
      return {
        label: 'Unknown',
        icon: <AlertCircle className="h-5 w-5 text-gray-600" />,
        className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
      };
  }
}

function getDetectionIcon(result: DetectionResult) {
  switch (result) {
    case DetectionResult.HUMAN:
      return <CheckCircle2 className="h-6 w-6 text-green-600" />;
    case DetectionResult.MACHINE:
    case DetectionResult.VOICEMAIL:
      return <XCircle className="h-6 w-6 text-yellow-600" />;
    case DetectionResult.FAX:
      return <AlertCircle className="h-6 w-6 text-orange-600" />;
    default:
      return <AlertCircle className="h-6 w-6 text-gray-600" />;
  }
}

function getDetectionLabel(result: DetectionResult): string {
  switch (result) {
    case DetectionResult.HUMAN:
      return 'Human Answered';
    case DetectionResult.MACHINE:
      return 'Answering Machine';
    case DetectionResult.VOICEMAIL:
      return 'Voicemail';
    case DetectionResult.FAX:
      return 'Fax Machine';
    case DetectionResult.UNDECIDED:
      return 'Undecided';
    case DetectionResult.ERROR:
      return 'Detection Error';
    default:
      return 'Unknown';
  }
}
