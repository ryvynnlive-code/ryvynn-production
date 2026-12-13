'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RECOVERY_KEY = 'nxx-private-recovery-encrypted';

interface UrgeEntry {
  id: string;
  intensity: number; // 1-10
  trigger: string;
  whatHelped: string;
  notes: string;
  createdAt: string;
}

interface RecoveryData {
  startDate: string | null; // ISO date for day counter
  copingStrategies: string[];
  urgeLog: UrgeEntry[];
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted recovery vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

function calculateDays(startDate: string | null): number | null {
  if (!startDate) return null;
  const start = new Date(startDate);
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export default function PrivateRecoveryPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<RecoveryData>({
    startDate: null,
    copingStrategies: [],
    urgeLog: [],
  });
  const [startDateInput, setStartDateInput] = useState('');
  const [newStrategy, setNewStrategy] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [trigger, setTrigger] = useState('');
  const [whatHelped, setWhatHelped] = useState('');
  const [urgeNotes, setUrgeNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadData = async () => {
    try {
      const encrypted = localStorage.getItem(RECOVERY_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your recovery vault.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as RecoveryData;
      setData({
        startDate: parsed.startDate || null,
        copingStrategies: Array.isArray(parsed.copingStrategies) ? parsed.copingStrategies : [],
        urgeLog: Array.isArray(parsed.urgeLog) ? parsed.urgeLog.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [],
      });
      if (parsed.startDate) setStartDateInput(parsed.startDate.slice(0, 10));
    } catch (err) {
      console.error('Failed to load recovery data', err);
      setMessage('Unable to decrypt existing recovery vault. You may start fresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const saveData = async (updated: RecoveryData) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(RECOVERY_KEY, encrypted);
      setData(updated);
      return true;
    } catch (err) {
      console.error('Save failed', err);
      setMessage('Failed to encrypt and save recovery vault.');
      return false;
    }
  };

  const handleSetStartDate = async () => {
    if (!startDateInput) return;
    setSaving(true);
    setMessage('');
    const updated = { ...data, startDate: startDateInput };
    const ok = await saveData(updated);
    if (ok) setMessage('Recovery start date saved privately.');
    setSaving(false);
  };

  const handleAddStrategy = async () => {
    if (!newStrategy.trim()) return;
    setSaving(true);
    const updated = {
      ...data,
      copingStrategies: [...data.copingStrategies, newStrategy.trim()],
    };
    const ok = await saveData(updated);
    if (ok) {
      setNewStrategy('');
      setMessage('Coping strategy added.');
    }
    setSaving(false);
  };

  const handleRemoveStrategy = async (index: number) => {
    setSaving(true);
    const updated = {
      ...data,
      copingStrategies: data.copingStrategies.filter((_, i) => i !== index),
    };
    const ok = await saveData(updated);
    if (ok) setMessage('Strategy removed.');
    setSaving(false);
  };

  const handleLogUrge = async () => {
    if (!trigger.trim()) {
      setMessage('Please note a trigger or situation.');
      return;
    }
    setSaving(true);
    const entry: UrgeEntry = {
      id: crypto.randomUUID(),
      intensity,
      trigger: trigger.trim(),
      whatHelped: whatHelped.trim(),
      notes: urgeNotes.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = {
      ...data,
      urgeLog: [entry, ...data.urgeLog],
    };
    const ok = await saveData(updated);
    if (ok) {
      setTrigger('');
      setWhatHelped('');
      setUrgeNotes('');
      setIntensity(5);
      setMessage('Urge logged privately. You are not alone in this.');
    }
    setSaving(false);
  };

  const days = calculateDays(data.startDate);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🌿</div>
          <p className="text-gray-400">Loading your private recovery vault…</p>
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
          <Link href="/dashboard" className="text-xs text-gray-500 hover:text-white mb-4 inline-block">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-2">
            Private Recovery Vault
          </h1>
          <p className="text-gray-400 text-sm">
            Device-only. Encrypted with your passphrase. Nothing leaves this browser. For trauma, crisis, and addiction support — judgment-free.
          </p>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-gray-900/50 border border-ryvynn-cyan/30 rounded-xl text-sm text-ryvynn-cyan">
            {message}
          </div>
        )}

        {/* Day Counter */}
        <div className="mb-10 p-6 bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-purple rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-4">Recovery Days</h2>
          {days !== null ? (
            <div className="text-center">
              <div className="text-6xl font-black text-ryvynn-cyan mb-2">{days}</div>
              <p className="text-gray-400">days since {new Date(data.startDate!).toLocaleDateString()}</p>
            </div>
          ) : (
            <p className="text-gray-500 text-sm mb-4">Set a start date to track your private recovery days. Optional and fully private.</p>
          )}
          <div className="flex gap-3 mt-4">
            <input
              type="date"
              value={startDateInput}
              onChange={(e) => setStartDateInput(e.target.value)}
              className="flex-1 bg-black border border-gray-700 rounded-xl px-4 py-3 text-white"
            />
            <button
              onClick={handleSetStartDate}
              disabled={saving || !startDateInput}
              className="px-6 py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>

        {/* Coping Strategies */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-white mb-4">Your Coping Strategies</h2>
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={newStrategy}
              onChange={(e) => setNewStrategy(e.target.value)}
              placeholder="Add a personal coping strategy…"
              className="flex-1 bg-black border border-gray-700 rounded-xl px-4 py-3 text-white"
            />
            <button
              onClick={handleAddStrategy}
              disabled={saving || !newStrategy.trim()}
              className="px-6 py-3 bg-ryvynn-purple/20 border border-ryvynn-purple rounded-xl font-bold text-white disabled:opacity-50"
            >
              Add
            </button>
          </div>
          {data.copingStrategies.length === 0 ? (
            <p className="text-gray-500 text-sm">No strategies yet. Add what works for you.</p>
          ) : (
            <ul className="space-y-2">
              {data.copingStrategies.map((s, i) => (
                <li key={i} className="flex items-center justify-between p-3 bg-gray-900/50 border border-gray-800 rounded-xl">
                  <span className="text-white">{s}</span>
                  <button
                    onClick={() => handleRemoveStrategy(i)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Log Urge */}
        <div className="mb-10 p-6 bg-gray-900/30 border border-gray-800 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-4">Log an Urge or Craving</h2>
          <p className="text-xs text-gray-500 mb-4">Private record. Helps you notice patterns without judgment.</p>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Intensity (1–10)</label>
              <input
                type="range"
                min={1}
                max={10}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-ryvynn-cyan font-bold">{intensity}</div>
            </div>
            <input
              type="text"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="What triggered this? (situation, feeling, place…)"
              className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 text-white"
            />
            <input
              type="text"
              value={whatHelped}
              onChange={(e) => setWhatHelped(e.target.value)}
              placeholder="What helped, or what are you trying?"
              className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 text-white"
            />
            <textarea
              value={urgeNotes}
              onChange={(e) => setUrgeNotes(e.target.value)}
              placeholder="Optional notes…"
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-xl px-4 py-3 text-white"
            />
            <button
              onClick={handleLogUrge}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white disabled:opacity-50"
            >
              {saving ? 'Saving privately…' : 'Log Urge Privately'}
            </button>
          </div>
        </div>

        {/* Urge Log */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Private Urge Log</h2>
          {data.urgeLog.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Logging is optional and stays only on this device.</p>
          ) : (
            <div className="space-y-4">
              {data.urgeLog.map((entry) => (
                <div key={entry.id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-ryvynn-cyan font-bold">Intensity {entry.intensity}/10</span>
                    <span className="text-xs text-gray-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-white text-sm mb-1"><span className="text-gray-500">Trigger:</span> {entry.trigger}</p>
                  {entry.whatHelped && (
                    <p className="text-white text-sm mb-1"><span className="text-gray-500">Helped:</span> {entry.whatHelped}</p>
                  )}
                  {entry.notes && (
                    <p className="text-gray-400 text-sm">{entry.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
