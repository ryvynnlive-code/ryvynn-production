'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CHECKIN_KEY = 'nxx-private-checkins-encrypted';

interface CheckinEntry {
  id: string;
  date: string;
  mood: number; // 1-5
  note: string;
  intention: string;
}

function getPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(PASSPHRASE_KEY);
}

export default function PrivateInsightsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CheckinEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadCheckins = async () => {
    try {
      const encrypted = localStorage.getItem(CHECKIN_KEY);
      if (!encrypted) {
        setMessage('No check-in data yet. Visit the Check-in page to begin tracking moods privately.');
        setLoading(false);
        return;
      }
      const passphrase = getPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to view insights. It is stored only on this device.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as CheckinEntry[];
      const sorted = Array.isArray(parsed)
        ? parsed.sort((a, b) => b.date.localeCompare(a.date))
        : [];
      setEntries(sorted);
    } catch (err) {
      console.error(err);
      setMessage('Unable to decrypt check-in data. Check your passphrase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadCheckins();
  }, [user]);

  const recent = entries.slice(0, 14); // last 14 entries
  const avgMood = entries.length
    ? (entries.reduce((sum, e) => sum + e.mood, 0) / entries.length).toFixed(1)
    : '—';
  const highCount = entries.filter((e) => e.mood >= 4).length;
  const lowCount = entries.filter((e) => e.mood <= 2).length;

  const encouragement = (() => {
    if (entries.length === 0) return 'Begin with a private check-in. Insights appear only on your device.';
    const avg = parseFloat(avgMood);
    if (avg >= 4) return 'Your recent moods show strength. Continue nurturing what supports you.';
    if (avg >= 3) return 'Steady progress. Small, consistent check-ins build clarity over time.';
    return 'Difficult days are part of the path. Your Safety Plan and Toolkit are here when needed.';
  })();

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
              Private Insights
            </h1>
            <p className="text-gray-400 mt-1">Device-only mood trends from your check-ins. Nothing leaves this browser.</p>
          </div>
          <Link href="/dashboard" className="text-sm text-ryvynn-cyan hover:underline">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        {loading ? (
          <p className="text-center text-gray-400 py-12">Loading private insights…</p>
        ) : message && entries.length === 0 ? (
          <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-8 text-center">
            <p className="text-gray-300 mb-4">{message}</p>
            <Link
              href="/checkin"
              className="inline-block px-6 py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold"
            >
              Start Check-in
            </Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-gray-800 rounded-2xl p-6 text-center">
                <div className="text-4xl font-black text-ryvynn-cyan">{entries.length}</div>
                <p className="text-sm text-gray-400 mt-1">Total check-ins</p>
              </div>
              <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-gray-800 rounded-2xl p-6 text-center">
                <div className="text-4xl font-black text-ryvynn-purple">{avgMood}</div>
                <p className="text-sm text-gray-400 mt-1">Average mood (1–5)</p>
              </div>
              <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border border-gray-800 rounded-2xl p-6 text-center">
                <div className="text-sm text-gray-300">
                  <span className="text-green-400">{highCount} high</span>
                  {' · '}
                  <span className="text-amber-400">{lowCount} low</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">Across all entries</p>
              </div>
            </div>

            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">Recent Mood Trend</h2>
              {recent.length === 0 ? (
                <p className="text-gray-500">No recent entries.</p>
              ) : (
                <div className="flex items-end justify-between gap-1 h-32">
                  {recent.slice().reverse().map((entry) => (
                    <div key={entry.id} className="flex-1 flex flex-col items-center group">
                      <div
                        className="w-full bg-gradient-to-t from-ryvynn-purple to-ryvynn-cyan rounded-t transition-all group-hover:opacity-80"
                        style={{ height: `${(entry.mood / 5) * 100}%` }}
                        title={`${entry.date}: ${entry.mood}/5`}
                      />
                      <span className="text-[10px] text-gray-500 mt-1 truncate w-full text-center">
                        {entry.date.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500 mt-4 text-center">Bars represent mood (taller = higher). Hover for details. All data stays on this device.</p>
            </div>

            <div className="bg-gray-900/40 border border-ryvynn-cyan/30 rounded-2xl p-6 mb-8">
              <p className="text-gray-200 leading-relaxed">{encouragement}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/checkin" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm">
                Add Check-in
              </Link>
              <Link href="/safety-plan" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm">
                Safety Plan
              </Link>
              <Link href="/toolkit" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm">
                Grounding Toolkit
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
