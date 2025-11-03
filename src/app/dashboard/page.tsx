'use client';

import { useEffect, useState } from 'react';
import { AmdStrategy, CallStatus, DetectionResult } from '@prisma/client';
import { Phone, Clock, Target, TrendingUp, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Call {
  id: string;
  targetNumber: string;
  amdStrategy: AmdStrategy;
  status: CallStatus;
  detectionResult: DetectionResult | null;
  detectionConfidence: number | null;
  detectDuration: number | null;
  dialedAt: Date;
  detectedAt: Date | null;
}

export default function Dashboard() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AmdStrategy | 'ALL'>('ALL');

  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    try {
      const response = await fetch('/api/calls');
      if (response.ok) {
        const data = await response.json();
        setCalls(data);
      }
    } catch (error) {
      console.error('Error fetching calls:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCalls = filter === 'ALL' 
    ? calls 
    : calls.filter(call => call.amdStrategy === filter);

  const stats = {
    total: calls.length,
    human: calls.filter(c => c.detectionResult === DetectionResult.HUMAN).length,
    machine: calls.filter(c => c.detectionResult === DetectionResult.MACHINE).length,
    avgConfidence: calls.length > 0
      ? calls.filter(c => c.detectionConfidence).reduce((acc, c) => acc + (c.detectionConfidence || 0), 0) / calls.filter(c => c.detectionConfidence).length
      : 0,
  };

  const getStrategyColor = (strategy: AmdStrategy) => {
    switch (strategy) {
      case 'TWILIO_NATIVE': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'JAMBONZ': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case 'HUGGINGFACE': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'GEMINI_FLASH': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
    }
  };

  const getResultColor = (result: DetectionResult | null) => {
    if (!result) return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    switch (result) {
      case 'HUMAN': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'MACHINE': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'VOICEMAIL': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <header className="border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link 
                href="/"
                className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center hover:opacity-90 transition-opacity"
              >
                <ArrowLeft className="h-5 w-5 text-white" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Call History
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  View and analyze past AMD detections
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Phone className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Total Calls</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Target className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.human}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Humans Detected</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.machine}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Machines Detected</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {stats.avgConfidence > 0 ? `${Math.round(stats.avgConfidence * 100)}%` : 'N/A'}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400">Avg Confidence</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {['ALL', 'TWILIO_NATIVE', 'JAMBONZ', 'HUGGINGFACE', 'GEMINI_FLASH'].map((strategy) => (
              <button
                key={strategy}
                onClick={() => setFilter(strategy as AmdStrategy | 'ALL')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === strategy
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {strategy === 'ALL' ? 'All Strategies' : strategy.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Calls Table */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-600 dark:text-slate-400">
                Loading calls...
              </div>
            ) : filteredCalls.length === 0 ? (
              <div className="p-12 text-center text-slate-600 dark:text-slate-400">
                No calls found. Start by making your first call!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Phone Number
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Strategy
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Detection
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Confidence
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Latency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Time
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredCalls.map((call) => (
                      <tr key={call.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">
                          {call.targetNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStrategyColor(call.amdStrategy)}`}>
                            {call.amdStrategy.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getResultColor(call.detectionResult)}`}>
                            {call.detectionResult || 'PENDING'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {call.detectionConfidence ? `${Math.round(call.detectionConfidence * 100)}%` : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {call.detectDuration ? `${(call.detectDuration / 1000).toFixed(2)}s` : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {new Date(call.dialedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
