'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MANTRA_KEY = 'nxx-private-mantra-encrypted';

interface MantraEntry {
  id: string;
  date: string;
  title: string;
  mantraOrAffirmation: string;
  contextOrWhenToUse: string;
  originOrWhyItResonates: string;
  bodySensationsOrFeel: string;
  intensityOfBeliefBefore: string;
  intensityOfBeliefAfter: string;
  howItHelps: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Personal Mantra & Affirmation vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMantraPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<MantraEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    mantraOrAffirmation: '',
    contextOrWhenToUse: '',
    originOrWhyItResonates: '',
    bodySensationsOrFeel: '',
    intensityOfBeliefBefore: '',
    intensityOfBeliefAfter: '',
    howItHelps: '',
    selfCompassionNote: '',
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
      if (!user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(MANTRA_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load mantra entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: MantraEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(MANTRA_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: MantraEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        mantraOrAffirmation: '',
        contextOrWhenToUse: '',
        originOrWhyItResonates: '',
        bodySensationsOrFeel: '',
        intensityOfBeliefBefore: '',
        intensityOfBeliefAfter: '',
        howItHelps: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Entry saved privately on this device only.');
    } catch (err) {
      setMessage('Unable to save. Please check your passphrase and try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this private entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setMessage('Entry deleted.');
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
          <h1 className="text-3xl font-bold mt-2">Personal Mantra & Affirmation Vault</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only space to create, refine, and practice personal mantras and affirmations that support you.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., Morning Anchor, Crisis Mantra"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Mantra or Affirmation</label>
            <textarea
              value={form.mantraOrAffirmation}
              onChange={(e) => setForm({ ...form, mantraOrAffirmation: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The phrase you want to practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or When to Use</label>
            <textarea
              value={form.contextOrWhenToUse}
              onChange={(e) => setForm({ ...form, contextOrWhenToUse: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Situations, times of day, or states when this helps"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Origin or Why It Resonates</label>
            <textarea
              value={form.originOrWhyItResonates}
              onChange={(e) => setForm({ ...form, originOrWhyItResonates: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where it came from or why it feels meaningful"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Sensations or Feel</label>
            <textarea
              value={form.bodySensationsOrFeel}
              onChange={(e) => setForm({ ...form, bodySensationsOrFeel: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you notice in your body when saying or thinking it"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Belief Intensity Before (1-10)</label>
              <input
                type="text"
                value={form.intensityOfBeliefBefore}
                onChange={(e) => setForm({ ...form, intensityOfBeliefBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Belief Intensity After (1-10)</label>
              <input
                type="text"
                value={form.intensityOfBeliefAfter}
                onChange={(e) => setForm({ ...form, intensityOfBeliefAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How It Helps</label>
            <textarea
              value={form.howItHelps}
              onChange={(e) => setForm({ ...form, howItHelps: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shifts or supports when you use it"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about this practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you notice?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Mantra / Affirmation'}
          </button>
        </form>

        <div className="space-y-4 mt-10">
          <h2 className="text-xl font-semibold">Your Private Mantras & Affirmations</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No mantras logged yet. Everything stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Personal Mantra'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.mantraOrAffirmation && (
                  <p className="text-sm text-gray-300 mb-1 italic"><span className="text-gray-500 not-italic">Mantra:</span> {entry.mantraOrAffirmation}</p>
                )}
                {entry.contextOrWhenToUse && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">When:</span> {entry.contextOrWhenToUse}</p>
                )}
                {entry.originOrWhyItResonates && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Why:</span> {entry.originOrWhyItResonates}</p>
                )}
                {(entry.intensityOfBeliefBefore || entry.intensityOfBeliefAfter) && (
                  <p className="text-sm text-gray-300 mb-1">
                    <span className="text-gray-500">Belief:</span> {entry.intensityOfBeliefBefore || '?'} → {entry.intensityOfBeliefAfter || '?'}
                  </p>
                )}
                {entry.howItHelps && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Helps:</span> {entry.howItHelps}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mt-2"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
