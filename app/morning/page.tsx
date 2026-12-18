'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MORNING_KEY = 'nxx-private-morning-encrypted';

interface MorningEntry {
  id: string;
  date: string;
  sleepQuality: string;
  intentionForDay: string;
  valuesAlignment: string;
  smallStep: string;
  selfCompassionNote: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Morning Intention vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMorningPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<MorningEntry[]>([]);
  const [form, setForm] = useState({
    sleepQuality: '',
    intentionForDay: '',
    valuesAlignment: '',
    smallStep: '',
    selfCompassionNote: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(MORNING_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load morning entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: MorningEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(MORNING_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.intentionForDay.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: MorningEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      sleepQuality: '',
      intentionForDay: '',
      valuesAlignment: '',
      smallStep: '',
      selfCompassionNote: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Morning Intention & Anchor</h1>
          <p className="text-gray-400 text-sm">
            A private space to set a gentle intention for the day, align with your values, and offer yourself kindness as you begin. Everything stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/40 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Sleep quality (optional)</label>
            <input
              type="text"
              value={form.sleepQuality}
              onChange={(e) => setForm({ ...form, sleepQuality: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Restful, light, interrupted..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Intention for the day</label>
            <textarea
              value={form.intentionForDay}
              onChange={(e) => setForm({ ...form, intentionForDay: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How do you want to move through today?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Values alignment</label>
            <textarea
              value={form.valuesAlignment}
              onChange={(e) => setForm({ ...form, valuesAlignment: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Which values does this intention serve?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Small step</label>
            <textarea
              value={form.smallStep}
              onChange={(e) => setForm({ ...form, smallStep: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="One concrete action that supports the intention..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Kind reminder as you start the day..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Anything else you want to keep..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving privately...' : 'Save Morning Intention'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. This space is yours alone.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-xs"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date} {entry.sleepQuality && `· Sleep: ${entry.sleepQuality}`}</p>
                {entry.intentionForDay && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Intention:</span> {entry.intentionForDay}</p>
                )}
                {entry.valuesAlignment && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Values:</span> {entry.valuesAlignment}</p>
                )}
                {entry.smallStep && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Small step:</span> {entry.smallStep}</p>
                )}
                {entry.selfCompassionNote && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Compassion:</span> {entry.selfCompassionNote}</p>
                )}
                {entry.notes && (
                  <p className="text-sm text-gray-300"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
