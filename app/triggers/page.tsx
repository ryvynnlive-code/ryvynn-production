'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const TRIGGERS_KEY = 'nxx-private-triggers-encrypted';

interface TriggerEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string;
  trigger: string;
  intensity: number; // 1-10
  emotions: string;
  context: string;
  whatHelped: string;
  reflection: string;
  createdAt: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Triggers & Patterns vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateTriggersPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<TriggerEntry[]>([]);
  const [trigger, setTrigger] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [emotions, setEmotions] = useState('');
  const [context, setContext] = useState('');
  const [whatHelped, setWhatHelped] = useState('');
  const [reflection, setReflection] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadEntries = async () => {
    try {
      const encrypted = localStorage.getItem(TRIGGERS_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your triggers vault.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as TriggerEntry[];
      setEntries(
        Array.isArray(parsed)
          ? parsed.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
          : []
      );
    } catch (err) {
      console.error(err);
      setMessage('Unable to decrypt triggers vault. Check passphrase or data may be corrupted.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadEntries();
  }, [user]);

  const saveEntries = async (updated: TriggerEntry[]) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(TRIGGERS_KEY, encrypted);
      setEntries(
        updated.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      );
      return true;
    } catch (err) {
      console.error(err);
      setMessage('Failed to encrypt and save.');
      return false;
    }
  };

  const handleSave = async () => {
    if (!trigger.trim()) {
      setMessage('Describe the trigger or pattern.');
      return;
    }
    setSaving(true);
    setMessage('');
    const now = new Date();
    const newEntry: TriggerEntry = {
      id: crypto.randomUUID(),
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
      trigger: trigger.trim(),
      intensity: Math.max(1, Math.min(10, intensity)),
      emotions: emotions.trim(),
      context: context.trim(),
      whatHelped: whatHelped.trim(),
      reflection: reflection.trim(),
      createdAt: now.toISOString(),
    };
    const updated = [newEntry, ...entries];
    const ok = await saveEntries(updated);
    if (ok) {
      setTrigger('');
      setIntensity(5);
      setEmotions('');
      setContext('');
      setWhatHelped('');
      setReflection('');
      setMessage('Trigger entry saved privately on this device.');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
    setMessage('Entry deleted.');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading private triggers vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
              Triggers & Patterns
            </h1>
            <p className="text-gray-400 mt-1">
              Private device-only log of triggers, patterns, and what helped. Encrypted with your passphrase. Nothing leaves this device.
            </p>
          </div>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Log a Trigger or Pattern</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">What was the trigger or pattern?</label>
              <textarea
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Describe what happened or the pattern you noticed..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Intensity (1–10)</label>
              <input
                type="range"
                min={1}
                max={10}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-ryvynn-cyan font-semibold">{intensity}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Emotions involved</label>
              <input
                type="text"
                value={emotions}
                onChange={(e) => setEmotions(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="e.g., anxiety, anger, shame, emptiness..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Context — what was happening?</label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Where, who, time of day, preceding events..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">What helped or coping used?</label>
              <textarea
                value={whatHelped}
                onChange={(e) => setWhatHelped(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Breathing, leaving the room, calling someone, grounding..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Reflection (optional)</label>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="w-full bg-black border border-gray-700 rounded-lg p-3 text-white focus:border-ryvynn-cyan outline-none"
                rows={2}
                placeholder="Any insight or note for next time..."
              />
            </div>
            <button
              onClick={handleSave}
              disabled={saving || !trigger.trim()}
              className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
            >
              {saving ? 'Saving privately...' : 'Save Entry Privately'}
            </button>
            {message && <p className="text-sm text-center text-gray-400">{message}</p>}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Private Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Logging patterns is private and stays on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-sm text-gray-400">{entry.date} {entry.time}</span>
                      <span className="ml-3 text-ryvynn-cyan font-semibold">Intensity {entry.intensity}/10</span>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-white mb-2"><strong>Trigger:</strong> {entry.trigger}</p>
                  {entry.emotions && <p className="text-gray-300 text-sm mb-1"><strong>Emotions:</strong> {entry.emotions}</p>}
                  {entry.context && <p className="text-gray-300 text-sm mb-1"><strong>Context:</strong> {entry.context}</p>}
                  {entry.whatHelped && <p className="text-gray-300 text-sm mb-1"><strong>What helped:</strong> {entry.whatHelped}</p>}
                  {entry.reflection && <p className="text-gray-400 text-sm italic">Reflection: {entry.reflection}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
