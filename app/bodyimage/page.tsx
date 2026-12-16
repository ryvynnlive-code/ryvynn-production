'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const BODYIMAGE_KEY = 'nxx-private-bodyimage-encrypted';

interface BodyImageEntry {
  id: string;
  date: string;
  bodyAreaOrConcern: string;
  automaticThought: string;
  intensity: string;
  emotions: string;
  contextOrTrigger: string;
  compassionateReframe: string;
  whatHelped: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Body Image & Self-Perception vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateBodyImagePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<BodyImageEntry[]>([]);
  const [form, setForm] = useState({
    bodyAreaOrConcern: '',
    automaticThought: '',
    intensity: '5',
    emotions: '',
    contextOrTrigger: '',
    compassionateReframe: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(BODYIMAGE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          setEntries(JSON.parse(decrypted));
        }
      } catch (err) {
        console.error('Decrypt failed', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: BodyImageEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(BODYIMAGE_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.automaticThought.trim()) {
      setMessage('Please note the automatic thought about your body or appearance.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: BodyImageEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      bodyAreaOrConcern: '',
      automaticThought: '',
      intensity: '5',
      emotions: '',
      contextOrTrigger: '',
      compassionateReframe: '',
      whatHelped: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setEntries(updated);
  }

  if (authLoading || loading) {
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Body Image & Self-Perception</h1>
          <p className="text-gray-400 text-sm">
            Observe thoughts about your body and appearance with kindness. Capture automatic thoughts, explore their impact, and practice compassionate reframes — stored only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <h2 className="font-semibold text-lg">New Entry</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body area or concern</label>
            <input
              type="text"
              value={form.bodyAreaOrConcern}
              onChange={(e) => setForm({ ...form, bodyAreaOrConcern: e.target.value })}
              placeholder="e.g., weight, face, specific feature, overall appearance"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Automatic thought *</label>
            <textarea
              value={form.automaticThought}
              onChange={(e) => setForm({ ...form, automaticThought: e.target.value })}
              placeholder="What thought came up about your body or appearance? Quote it as closely as you can."
              rows={3}
              required
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions</label>
              <input
                type="text"
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                placeholder="e.g., shame, anxiety, sadness"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or trigger</label>
            <textarea
              value={form.contextOrTrigger}
              onChange={(e) => setForm({ ...form, contextOrTrigger: e.target.value })}
              placeholder="What was happening? Mirror, photo, comparison, clothing, etc."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate reframe</label>
            <textarea
              value={form.compassionateReframe}
              onChange={(e) => setForm({ ...form, compassionateReframe: e.target.value })}
              placeholder="A kinder, more balanced way to view this thought or your body."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              placeholder="Actions, reminders, or practices that reduced the intensity."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What do you notice about this pattern? What matters to you beyond appearance?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to remember."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Privately'}
            </button>
          </div>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No entries yet. This space is yours alone.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {entry.bodyAreaOrConcern && (
                      <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">
                        {entry.bodyAreaOrConcern}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">Intensity: {entry.intensity}/10</span>
                  </div>
                  <h3 className="font-medium text-white mb-2 italic">“{entry.automaticThought}”</h3>
                  {entry.emotions && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Emotions:</span> {entry.emotions}
                    </p>
                  )}
                  {entry.contextOrTrigger && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Context:</span> {entry.contextOrTrigger}
                    </p>
                  )}
                  {entry.compassionateReframe && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Reframe:</span> {entry.compassionateReframe}
                    </p>
                  )}
                  {entry.whatHelped && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">What helped:</span> {entry.whatHelped}
                    </p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Reflection:</span> {entry.reflection}
                    </p>
                  )}
                  {entry.notes && <p className="text-sm text-gray-400 mt-2 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
