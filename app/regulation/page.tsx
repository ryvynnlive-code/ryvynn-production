'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const REGULATION_KEY = 'nxx-private-regulation-encrypted';

interface SessionLog {
  id: string;
  date: string;
  skill: string;
  intensityBefore: number;
  intensityAfter: number;
  durationMinutes: number;
  note: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted emotion regulation logs.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateEmotionRegulationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [skill, setSkill] = useState('paced-breathing');
  const [intensityBefore, setIntensityBefore] = useState(7);
  const [intensityAfter, setIntensityAfter] = useState(4);
  const [duration, setDuration] = useState(5);
  const [note, setNote] = useState('');
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [inhaleSec, setInhaleSec] = useState(4);
  const [exhaleSec, setExhaleSec] = useState(6);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [pmrStep, setPmrStep] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const breathRef = useRef<NodeJS.Timeout | null>(null);

  const pmrSteps = [
    'Feet & lower legs: tense for 5s, then release',
    'Thighs: tense for 5s, then release',
    'Abdomen: tense for 5s, then release',
    'Chest & shoulders: tense for 5s, then release',
    'Arms & hands: tense for 5s, then release',
    'Neck & face: tense for 5s, then release',
    'Whole body: notice the contrast of tension vs. release',
  ];

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadLogs = async () => {
    try {
      const encrypted = localStorage.getItem(REGULATION_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your logs.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as SessionLog[];
      setLogs(Array.isArray(parsed) ? parsed.sort((a, b) => b.date.localeCompare(a.date)) : []);
    } catch (err) {
      console.error('Failed to load logs', err);
      setMessage('Unable to decrypt existing logs. You may start fresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadLogs();
  }, [user]);

  const saveLogs = async (updated: SessionLog[]) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(REGULATION_KEY, encrypted);
      setLogs(updated);
      return true;
    } catch (err) {
      console.error('Save failed', err);
      setMessage('Encryption failed. Please try again.');
      return false;
    }
  };

  const startPacedBreathing = () => {
    setIsBreathing(true);
    setBreathPhase('inhale');
    let remaining = duration * 60;
    setSecondsLeft(remaining);

    const cycle = () => {
      setBreathPhase((prev) => (prev === 'inhale' ? 'exhale' : 'inhale'));
    };

    breathRef.current = setInterval(cycle, (inhaleSec + exhaleSec) * 1000);

    timerRef.current = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        stopBreathing();
      }
    }, 1000);
  };

  const stopBreathing = () => {
    setIsBreathing(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (breathRef.current) clearInterval(breathRef.current);
    setSecondsLeft(0);
  };

  const logSession = async () => {
    if (saving) return;
    setSaving(true);
    const newLog: SessionLog = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      skill,
      intensityBefore,
      intensityAfter,
      durationMinutes: duration,
      note: note.trim(),
    };
    const updated = [newLog, ...logs];
    const ok = await saveLogs(updated);
    if (ok) {
      setNote('');
      setMessage('Session logged privately on this device.');
    }
    setSaving(false);
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🌊</div>
          <p className="text-gray-400">Loading private regulation tools…</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <PrivacyAssurance />
        <div className="mb-8">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Sanctuary Hub
          </Link>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mt-4 mb-2">
            Private Emotion Regulation Toolkit
          </h1>
          <p className="text-gray-400 text-sm">
            Evidence-informed skills (inspired by DBT) for moments of intensity. Everything stays on this device only.
          </p>
        </div>

        {/* Skills Reference */}
        <section className="mb-10 bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Skills Reference</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-300">
            <div>
              <strong className="text-ryvynn-cyan">TIPP</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Temperature: cold water on face or hold ice</li>
                <li>Intense exercise: short burst to discharge energy</li>
                <li>Paced breathing: longer exhale</li>
                <li>Paired muscle relaxation: tense then release</li>
              </ul>
            </div>
            <div>
              <strong className="text-ryvynn-purple">STOP & Urge Surfing</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Stop — pause before acting</li>
                <li>Take a breath</li>
                <li>Observe what is happening</li>
                <li>Proceed mindfully</li>
                <li>Urge surfing: ride the wave without acting; it will peak and fall</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Paced Breathing */}
        <section className="mb-10 bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Paced Breathing</h2>
          <div className="flex flex-wrap gap-4 mb-4 items-end">
            <label className="text-sm text-gray-400">
              Inhale (s)
              <input type="number" min={2} max={10} value={inhaleSec} onChange={(e) => setInhaleSec(Number(e.target.value))} className="ml-2 w-16 bg-black border border-gray-700 rounded px-2 py-1 text-white" />
            </label>
            <label className="text-sm text-gray-400">
              Exhale (s)
              <input type="number" min={3} max={12} value={exhaleSec} onChange={(e) => setExhaleSec(Number(e.target.value))} className="ml-2 w-16 bg-black border border-gray-700 rounded px-2 py-1 text-white" />
            </label>
            <label className="text-sm text-gray-400">
              Minutes
              <input type="number" min={1} max={30} value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="ml-2 w-16 bg-black border border-gray-700 rounded px-2 py-1 text-white" />
            </label>
          </div>
          {!isBreathing ? (
            <button onClick={startPacedBreathing} className="bg-ryvynn-cyan text-black font-semibold px-6 py-2 rounded-lg hover:opacity-90">
              Start Paced Breathing
            </button>
          ) : (
            <div className="text-center">
              <div className={`text-5xl mb-2 transition-all ${breathPhase === 'inhale' ? 'scale-110 text-ryvynn-cyan' : 'scale-100 text-ryvynn-purple'}`}>
                {breathPhase === 'inhale' ? 'Inhale' : 'Exhale'}
              </div>
              <p className="text-2xl font-mono text-white mb-4">{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</p>
              <button onClick={stopBreathing} className="bg-gray-700 text-white px-6 py-2 rounded-lg">
                Stop
              </button>
            </div>
          )}
        </section>

        {/* Progressive Muscle Relaxation */}
        <section className="mb-10 bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Progressive Muscle Relaxation</h2>
          <p className="text-gray-300 mb-4">Current step: <strong className="text-ryvynn-cyan">{pmrSteps[pmrStep]}</strong></p>
          <div className="flex gap-3">
            <button onClick={() => setPmrStep((s) => Math.max(0, s - 1))} disabled={pmrStep === 0} className="bg-gray-700 px-4 py-2 rounded disabled:opacity-50">Previous</button>
            <button onClick={() => setPmrStep((s) => Math.min(pmrSteps.length - 1, s + 1))} disabled={pmrStep === pmrSteps.length - 1} className="bg-ryvynn-purple px-4 py-2 rounded text-white">Next Step</button>
            <button onClick={() => setPmrStep(0)} className="text-gray-400 text-sm underline">Reset</button>
          </div>
        </section>

        {/* Log Session */}
        <section className="mb-10 bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Log a Private Session</h2>
          <div className="space-y-4">
            <label className="block text-sm text-gray-400">
              Skill used
              <select value={skill} onChange={(e) => setSkill(e.target.value)} className="mt-1 w-full bg-black border border-gray-700 rounded px-3 py-2 text-white">
                <option value="paced-breathing">Paced Breathing</option>
                <option value="pmr">Progressive Muscle Relaxation</option>
                <option value="tipp">TIPP</option>
                <option value="urge-surfing">Urge Surfing</option>
                <option value="self-soothing">Self-Soothing</option>
                <option value="other">Other</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm text-gray-400">
                Intensity before (1-10)
                <input type="number" min={1} max={10} value={intensityBefore} onChange={(e) => setIntensityBefore(Number(e.target.value))} className="mt-1 w-full bg-black border border-gray-700 rounded px-3 py-2 text-white" />
              </label>
              <label className="text-sm text-gray-400">
                Intensity after (1-10)
                <input type="number" min={1} max={10} value={intensityAfter} onChange={(e) => setIntensityAfter(Number(e.target.value))} className="mt-1 w-full bg-black border border-gray-700 rounded px-3 py-2 text-white" />
              </label>
            </div>
            <label className="block text-sm text-gray-400">
              Optional note
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full bg-black border border-gray-700 rounded px-3 py-2 text-white" placeholder="What helped? What did you notice?" />
            </label>
            <button onClick={logSession} disabled={saving} className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-6 py-2 rounded-lg disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Encrypted Log'}
            </button>
            {message && <p className="text-sm text-ryvynn-cyan">{message}</p>}
          </div>
        </section>

        {/* Recent Logs */}
        {logs.length > 0 && (
          <section className="bg-gray-900/30 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Recent Private Logs ({logs.length})</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto text-sm">
              {logs.slice(0, 10).map((log) => (
                <div key={log.id} className="border-b border-gray-800 pb-2">
                  <div className="flex justify-between text-gray-400">
                    <span>{new Date(log.date).toLocaleString()}</span>
                    <span>{log.skill}</span>
                  </div>
                  <div className="text-white">
                    {log.intensityBefore} → {log.intensityAfter} · {log.durationMinutes} min
                  </div>
                  {log.note && <p className="text-gray-300 mt-1">{log.note}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
