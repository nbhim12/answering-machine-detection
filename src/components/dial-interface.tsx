'use client';

import { useState } from 'react';
import { AmdStrategy } from '@prisma/client';
import { Phone, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatPhoneNumber } from '@/lib/utils';

interface DialInterfaceProps {
  onCallInitiated?: (callId: string) => void;
}

export function DialInterface({ onCallInitiated }: DialInterfaceProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amdStrategy, setAmdStrategy] = useState<AmdStrategy>(
    AmdStrategy.TWILIO_NATIVE
  );
  const [isDialing, setIsDialing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDial = async () => {
    setError(null);
    setIsDialing(true);

    try {
      // Validate phone number
      if (!phoneNumber || phoneNumber.length < 10) {
        throw new Error('Please enter a valid phone number');
      }

      const formattedNumber = formatPhoneNumber(phoneNumber);

      // Call API to initiate call
      const response = await fetch('/api/dial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetNumber: formattedNumber,
          amdStrategy,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to initiate call');
      }

      const data = await response.json();
      
      // Notify parent component
      if (onCallInitiated && data.callId) {
        onCallInitiated(data.callId);
      }

      // Reset form
      setPhoneNumber('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsDialing(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center gap-2">
          <Phone className="h-6 w-6" />
          Outbound Call Dialer
        </CardTitle>
        <CardDescription>
          Dial a number with intelligent answering machine detection
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Phone Number Input */}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1 (800) 774-2678"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            disabled={isDialing}
            className="text-lg"
          />
          <p className="text-xs text-muted-foreground">
            Enter US number in any format (e.g., 8007742678, 800-774-2678, +18007742678)
          </p>
        </div>

        {/* AMD Strategy Selection */}
        <div className="space-y-2">
          <Label htmlFor="strategy">AMD Detection Strategy</Label>
          <Select
            value={amdStrategy}
            onValueChange={(value) => setAmdStrategy(value as AmdStrategy)}
            disabled={isDialing}
          >
            <SelectTrigger id="strategy">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={AmdStrategy.TWILIO_NATIVE}>
                Twilio Native (~2.5s, 85-90% accuracy)
              </SelectItem>
              <SelectItem value={AmdStrategy.JAMBONZ}>
                Jambonz SIP (~1.8s, 91% accuracy) ⚡
              </SelectItem>
              <SelectItem value={AmdStrategy.HUGGINGFACE}>
                HuggingFace ML (~3.2s, 94% accuracy) 🎯
              </SelectItem>
              <SelectItem value={AmdStrategy.GEMINI_FLASH}>
                Gemini Flash AI (~1.9s, 96% accuracy) 🤖
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {getStrategyDescription(amdStrategy)}
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Dial Button */}
        <Button
          onClick={handleDial}
          disabled={isDialing || !phoneNumber}
          className="w-full h-12 text-lg"
          size="lg"
        >
          {isDialing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Dialing...
            </>
          ) : (
            <>
              <Phone className="h-5 w-5" />
              Dial Now
            </>
          )}
        </Button>

        {/* Test Numbers Info */}
        <div className="pt-4 border-t">
          <p className="text-sm font-medium mb-2">Test Numbers (Voicemail):</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
            <button
              onClick={() => setPhoneNumber('18007742678')}
              className="text-left p-2 rounded hover:bg-accent transition-colors cursor-pointer disabled:cursor-not-allowed"
              disabled={isDialing}
            >
              <div className="font-medium">Costco</div>
              <div className="text-muted-foreground">1-800-774-2678</div>
            </button>
            <button
              onClick={() => setPhoneNumber('18008066453')}
              className="text-left p-2 rounded hover:bg-accent transition-colors cursor-pointer disabled:cursor-not-allowed"
              disabled={isDialing}
            >
              <div className="font-medium">Nike</div>
              <div className="text-muted-foreground">1-800-806-6453</div>
            </button>
            <button
              onClick={() => setPhoneNumber('18882211161')}
              className="text-left p-2 rounded hover:bg-accent transition-colors cursor-pointer disabled:cursor-not-allowed"
              disabled={isDialing}
            >
              <div className="font-medium">PayPal</div>
              <div className="text-muted-foreground">1-888-221-1161</div>
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getStrategyDescription(strategy: AmdStrategy): string {
  switch (strategy) {
    case AmdStrategy.TWILIO_NATIVE:
      return 'Baseline AMD using Twilio\'s cloud API. Production-ready and reliable.';
    case AmdStrategy.JAMBONZ:
      return 'SIP-based real-time detection. Fastest latency with excellent accuracy.';
    case AmdStrategy.HUGGINGFACE:
      return 'Wav2Vec2 transformer model for audio classification. High ML accuracy.';
    case AmdStrategy.GEMINI_FLASH:
      return 'Google AI multimodal analysis. Highest accuracy with contextual reasoning.';
    default:
      return '';
  }
}
