'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MEDITATION_KEY = 'nxx-private-meditation-encrypted';

interface Session {
  id: string;
  date: string;
  durationMinutes: number;
  type: string;
  feltAfter: number; // 1-5
  note: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted meditation sessions.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMeditationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [sessions, setSessions] = useState<Session[]>([]);
  const [duration, setDuration] = useState(10);
  const [type, setType] = useState('breath');
  const [feltAfter, setFeltAfter] = useState(3);
  const [note, setNote] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadSessions = async () => {
    try {
      const encrypted = localStorage.getItem(MEDITATION_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your sessions.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as Session[];
      setSessions(Array.isArray(parsed) ? parsed.sort((a, b) => b.date.localeCompare(a.date)) : []);
    } catch (err) {
      console.error('Failed to load sessions', err);
      setMessage('Unable to decrypt existing sessions. You may start fresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadSessions();
  }, [user]);

  const saveSessions = async (updated: Session[]) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(MEDITATION_KEY, encrypted);
      setSessions(updated);
      return true;
    } catch (err) {
      console.error('Save failed', err);
      setMessage('Failed to encrypt and save sessions.');
      return false;
    }
  };

  const startTimer = () => {
    if (duration < 1 || duration > 120) return;
    setSecondsLeft(duration * 60);
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            // Optional soft chime or just stop
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, secondsLeft]);

  const logSession = async () => {
    if (saving) return;
    setSaving(true);
    setMessage('');
    const newSession: Session = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      durationMinutes: duration,
      type,
      feltAfter,
      note: note.trim(),
    };
    const updated = [newSession, ...sessions];
    const ok = await saveSessions(updated);
    if (ok) {
      setNote('');
      setMessage('Session logged privately on this device.');
    }
    setSaving(false);
  };

  const deleteSession = async (id: string) => {
    if (!confirm('Permanently delete this session from your device?')) return;
    const updated = sessions.filter((s) => s.id !== id);
    await saveSessions(updated);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🧘</div>
          <p className="text-gray-400">Loading your private meditation space...</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <PrivacyAssurance />
        <div className="mb-8">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-ryvynn-cyan">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-4 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Private Meditation & Mindfulness
          </h1>
          <p className="text-gray-400 mt-2">
            Timer and session log stay only on this device. Encrypted with your passphrase. Nothing leaves your sanctuary.
          </p>
        </div>

        {/* Timer */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8 text-center">
          <div className="text-6xl font-mono mb-4 text-ryvynn-cyan">
            {isRunning || secondsLeft > 0 ? formatTime(secondsLeft) : `${duration}:00`}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-4">
            <label className="text-sm text-gray-400">
              Minutes:
              <input
                type="number"
                min={1}
                max={120}
                value={duration}
                onChange={(e) => setDuration(Math.max(1, Math.min(120, parseInt(e.target.value) || 1)))}
                disabled={isRunning}
                className="ml-2 w-20 bg-black border border-gray-700 rounded px-2 py-1 text-white"
              />
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={isRunning}
              className="bg-black border border-gray-700 rounded px-3 py-1 text-white"
            >
              <option value="breath">Breath Focus</option>
              <option value="body-scan">Body Scan</option>
              <option value="loving-kindness">Loving Kindness</option>
              <option value="walking">Walking</option>
              <option value="other">Other</option>
            </select>
          </div>
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="px-8 py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white hover:scale-105 transition-all"
            >
              Start Session
            </button>
          ) : (
            <button
              onClick={stopTimer}
              className="px-8 py-3 bg-gray-800 border border-gray-600 rounded-xl font-bold text-white"
            >
              Stop
            </button>
          )}
          {secondsLeft === 0 && !isRunning && duration > 0 && (
            <p className="text-green-400 mt-4 text-sm">Session complete. Log how it felt below if you wish.</p>
          )}
        </div>

        {/* Log Form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-4">Log This Session</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">How did you feel after? (1–5)</label>
              <input
                type="range"
                min={1}
                max={5}
                value={feltAfter}
                onChange={(e) => setFeltAfter(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-ryvynn-cyan font-bold">{feltAfter}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Optional note</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                placeholder="Any reflections stay only here..."
              />
            </div>
            <button
              onClick={logSession}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white disabled:opacity-50"
            >
              {saving ? 'Encrypting...' : 'Save Session Privately'}
            </button>
          </div>
          {message && <p className="text-sm text-center mt-4 text-ryvynn-cyan">{message}</p>}
        </div>

        {/* Past Sessions */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Your Private Sessions ({sessions.length})</h2>
          {sessions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No sessions logged yet. Begin when you are ready.</p>
          ) : (
            <div className="space-y-4">
              {sessions.map((s) => (
                <div key={s.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-white">
                        {new Date(s.date).toLocaleDateString()} • {s.durationMinutes} min • {s.type}
                      </p>
                      <p className="text-sm text-gray-400">Felt after: {s.feltAfter}/5</p>
                      {s.note && <p className="text-sm text-gray-300 mt-1">{s.note}</p>}
                    </div>
                    <button
                      onClick={() => deleteSession(s.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
