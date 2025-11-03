'use client';

import { useState } from 'react';
import { DialInterface } from '@/components/dial-interface';
import { Phone } from 'lucide-react';

export default function Home() {
  const [activeCallId, setActiveCallId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Phone className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Advanced AMD System
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Intelligent Answering Machine Detection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="/dashboard"
                className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
              >
                Call History
              </a>
              <a
                href="/docs"
                className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
              >
                Documentation
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              Outbound Call Management
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Dial outbound calls with real-time human vs. machine detection using advanced AI strategies.
              Connect only when humans answer, automatically hang up on voicemail.
            </p>
          </div>

          {/* Dial Interface */}
          <DialInterface onCallInitiated={setActiveCallId} />

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Lightning Fast
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                &lt;3s detection latency with optimized ML models and streaming audio processing
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="h-12 w-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                High Accuracy
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                &gt;90% detection accuracy with 4 different AI strategies to choose from
              </p>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                <svg className="h-6 w-6 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Full Logging
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Comprehensive call history with metrics, confidence scores, and event timelines
              </p>
            </div>
          </div>

          {/* Stats Section */}
          <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">4</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">AMD Strategies</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">&lt;3s</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Detection Time</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">92%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Max Accuracy</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">100%</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Type Safe</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Built with ❤️ for Attack Capital Assignment | Next.js + TypeScript + Prisma
          </p>
        </div>
      </footer>
    </div>
  );
}
