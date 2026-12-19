'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ABC_KEY = 'nxx-private-abc-encrypted';

interface ABCEntry {
  id: string;
  date: string;
  titleOrSituation: string;
  antecedent: string;
  behaviorOrResponse: string;
  consequence: string;
  emotions: string;
  intensity: string;
  alternativeBehavior: string;
  whatHelped: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted ABC Model vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateABCPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ABCEntry[]>([]);
  const [form, setForm] = useState({
    titleOrSituation: '',
    antecedent: '',
    behaviorOrResponse: '',
    consequence: '',
    emotions: '',
    intensity: '',
    alternativeBehavior: '',
    whatHelped: '',
    reflection: '',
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
        const encrypted = localStorage.getItem(ABC_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load ABC entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: ABCEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(ABC_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titleOrSituation.trim()) {
      setMessage('Please describe the situation or title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: ABCEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      titleOrSituation: '',
      antecedent: '',
      behaviorOrResponse: '',
      consequence: '',
      emotions: '',
      intensity: '',
      alternativeBehavior: '',
      whatHelped: '',
      reflection: '',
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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">ABC Model Practice</h1>
          <p className="text-gray-400 text-sm">
            Private device-only practice of the Antecedent–Behavior–Consequence model. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title or situation</label>
            <input
              type="text"
              value={form.titleOrSituation}
              onChange={(e) => setForm({ ...form, titleOrSituation: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Brief title or what happened"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Antecedent (what came before)</label>
            <textarea
              value={form.antecedent}
              onChange={(e) => setForm({ ...form, antecedent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Events, thoughts, or triggers that preceded the behavior."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Behavior or response</label>
            <textarea
              value={form.behaviorOrResponse}
              onChange={(e) => setForm({ ...form, behaviorOrResponse: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What you did, said, thought, or felt in the moment."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Consequence (what followed)</label>
            <textarea
              value={form.consequence}
              onChange={(e) => setForm({ ...form, consequence: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Immediate and later results of the behavior."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
              <input
                type="text"
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="e.g. Anxiety, shame, anger"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1-10)</label>
              <input
                type="text"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="e.g. 7/10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Alternative behavior or response</label>
            <textarea
              value={form.alternativeBehavior}
              onChange={(e) => setForm({ ...form, alternativeBehavior: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What could you try next time that might lead to a different consequence?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped or what you learned</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Insights, skills, or supports that made a difference."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What patterns do you notice? How does this serve you?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional notes."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your practice stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-gray-500">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-sm text-white font-medium mb-1">{entry.titleOrSituation}</p>
                {entry.antecedent && <p className="text-xs text-gray-400">A: {entry.antecedent}</p>}
                {entry.behaviorOrResponse && <p className="text-xs text-gray-400">B: {entry.behaviorOrResponse}</p>}
                {entry.consequence && <p className="text-xs text-gray-400">C: {entry.consequence}</p>}
                {entry.emotions && <p className="text-xs text-gray-300 mt-1">Emotions: {entry.emotions} {entry.intensity && `(${entry.intensity})`}</p>}
                {entry.reflection && <p className="text-xs text-gray-400 mt-1 italic">{entry.reflection}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
