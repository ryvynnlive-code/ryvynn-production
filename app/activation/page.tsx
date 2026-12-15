'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ACTIVATION_KEY = 'nxx-private-activation-encrypted';

interface ActivationEntry {
  id: string;
  date: string;
  activity: string;
  category: 'pleasurable' | 'mastery' | 'social' | 'necessary' | 'self-care' | 'other';
  moodBefore: number;
  moodAfter: number;
  enjoyment: number;
  mastery: number;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Behavioral Activation vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateActivationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ActivationEntry[]>([]);
  const [form, setForm] = useState({
    activity: '',
    category: 'pleasurable' as ActivationEntry['category'],
    moodBefore: 5,
    moodAfter: 5,
    enjoyment: 5,
    mastery: 5,
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function load() {
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(ACTIVATION_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load activation entries', e);
        setMessage('Could not decrypt existing entries. Passphrase may be incorrect.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: ActivationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(ACTIVATION_KEY, encrypted);
    setEntries(updated);
  }

  async function addEntry() {
    if (!form.activity.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: ActivationEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      activity: form.activity.trim(),
      category: form.category,
      moodBefore: form.moodBefore,
      moodAfter: form.moodAfter,
      enjoyment: form.enjoyment,
      mastery: form.mastery,
      notes: form.notes.trim(),
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      activity: '',
      category: 'pleasurable',
      moodBefore: 5,
      moodAfter: 5,
      enjoyment: 5,
      mastery: 5,
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-ryvynn-cyan text-2xl mb-2">Loading your private vault...</div>
          <p className="text-gray-500 text-sm">Device-only encrypted data</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Behavioral Activation
          </h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 text-sm mb-8 text-center">
          Private activity log to track what you do and how it affects your mood. Evidence-based for depression and low energy.
          All data stays encrypted on this device only.
        </p>

        {message && (
          <div className="bg-green-900/30 border border-green-700 text-green-300 text-sm p-3 rounded-lg mb-6 text-center">
            {message}
          </div>
        )}

        {/* Form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-10">
          <h2 className="text-lg font-semibold mb-4">Log an Activity</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Activity</label>
              <input
                type="text"
                value={form.activity}
                onChange={(e) => setForm({ ...form, activity: e.target.value })}
                placeholder="What did you do? (e.g., short walk, called a friend, cooked a meal)"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ActivationEntry['category'] })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none"
              >
                <option value="pleasurable">Pleasurable</option>
                <option value="mastery">Mastery / Accomplishment</option>
                <option value="social">Social / Connection</option>
                <option value="necessary">Necessary / Routine</option>
                <option value="self-care">Self-Care</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Mood Before (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.moodBefore}
                  onChange={(e) => setForm({ ...form, moodBefore: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Mood After (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.moodAfter}
                  onChange={(e) => setForm({ ...form, moodAfter: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Enjoyment (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.enjoyment}
                  onChange={(e) => setForm({ ...form, enjoyment: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Mastery (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.mastery}
                  onChange={(e) => setForm({ ...form, mastery: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Notes / Reflection (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="How did it feel? What did you notice? Any barriers or insights?"
                rows={3}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none resize-none"
              />
            </div>

            <button
              onClick={addEntry}
              disabled={saving || !form.activity.trim()}
              className="mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition w-full"
            >
              {saving ? 'Saving...' : 'Save Activity Entry Privately'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Activity Log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Start small — even a brief activity counts. Private and only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-semibold text-lg text-ryvynn-cyan">{entry.activity}</h3>
                      <span className="text-xs text-gray-400 capitalize">{entry.category}</span>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-300 mt-2">
                    <div>Mood Before: <span className="text-white">{entry.moodBefore}</span></div>
                    <div>Mood After: <span className="text-white">{entry.moodAfter}</span></div>
                    <div>Enjoyment: <span className="text-white">{entry.enjoyment}</span></div>
                    <div>Mastery: <span className="text-white">{entry.mastery}</span></div>
                  </div>
                  {entry.notes && <p className="text-sm text-gray-400 mt-2 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 text-center text-xs text-gray-600">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </div>
      </div>
    </div>
  );
}
