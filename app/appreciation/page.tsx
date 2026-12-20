'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const APPRECIATION_KEY = 'nxx-private-appreciation-encrypted';

interface AppreciationEntry {
  id: string;
  date: string;
  title: string;
  qualityOrAttribute: string;
  evidenceOrExamples: string;
  howItShowsUp: string;
  howItHelps: string;
  beliefIntensity: string;
  barriersToOwning: string;
  compassionateAffirmation: string;
  whenINeedToRemember: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Appreciation vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAppreciationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AppreciationEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    qualityOrAttribute: '',
    evidenceOrExamples: '',
    howItShowsUp: '',
    howItHelps: '',
    beliefIntensity: '',
    barriersToOwning: '',
    compassionateAffirmation: '',
    whenINeedToRemember: '',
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
        const encrypted = localStorage.getItem(APPRECIATION_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load appreciation entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: AppreciationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(APPRECIATION_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.qualityOrAttribute.trim() && !form.title.trim() && !form.evidenceOrExamples.trim()) {
      setMessage('Please name a quality, give evidence, or title the entry.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: AppreciationEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      qualityOrAttribute: '',
      evidenceOrExamples: '',
      howItShowsUp: '',
      howItHelps: '',
      beliefIntensity: '',
      barriersToOwning: '',
      compassionateAffirmation: '',
      whenINeedToRemember: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Self-appreciation entry saved privately on this device.');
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
        <p className="text-gray-400">Loading private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Self-Appreciation & Positive Qualities</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only space to notice, collect evidence for, and gently own qualities and strengths that are already present. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. My patience with family, or A quiet strength"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Quality or Attribute</label>
            <input
              type="text"
              value={form.qualityOrAttribute}
              onChange={(e) => setForm({ ...form, qualityOrAttribute: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. Resilience, kindness, curiosity, reliability, creativity"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence or Examples</label>
            <textarea
              value={form.evidenceOrExamples}
              onChange={(e) => setForm({ ...form, evidenceOrExamples: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Specific times this quality showed up. What did you do or say?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How It Shows Up</label>
            <textarea
              value={form.howItShowsUp}
              onChange={(e) => setForm({ ...form, howItShowsUp: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Behaviors, presence, words, or choices that express this quality"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How It Helps (self or others)</label>
            <textarea
              value={form.howItHelps}
              onChange={(e) => setForm({ ...form, howItHelps: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What becomes possible because of this quality?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Belief Intensity (1-10)</label>
              <input
                type="text"
                value={form.beliefIntensity}
                onChange={(e) => setForm({ ...form, beliefIntensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="How much do you currently own this? e.g. 6"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Barriers to Owning It</label>
              <input
                type="text"
                value={form.barriersToOwning}
                onChange={(e) => setForm({ ...form, barriersToOwning: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="What makes it hard to acknowledge?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate Affirmation</label>
            <textarea
              value={form.compassionateAffirmation}
              onChange={(e) => setForm({ ...form, compassionateAffirmation: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind, accurate statement that feels true enough to hold"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">When I Need to Remember This</label>
            <textarea
              value={form.whenINeedToRemember}
              onChange={(e) => setForm({ ...form, whenINeedToRemember: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Situations, moods, or moments when recalling this quality would help"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any insight about self-worth, noticing, or owning what is already present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving privately…' : 'Save Entry Privately'}
          </button>
          {message && <p className="text-sm text-green-400 text-center">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Saved Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries saved yet. Your first entry will appear here, encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || entry.qualityOrAttribute || 'Appreciation Entry'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.qualityOrAttribute && <p className="text-sm text-gray-300"><span className="text-gray-500">Quality:</span> {entry.qualityOrAttribute}</p>}
                {entry.beliefIntensity && <p className="text-sm text-gray-300"><span className="text-gray-500">Belief intensity:</span> {entry.beliefIntensity}/10</p>}
                {entry.evidenceOrExamples && <p className="text-sm text-gray-300"><span className="text-gray-500">Evidence:</span> {entry.evidenceOrExamples}</p>}
                {entry.howItShowsUp && <p className="text-sm text-gray-300"><span className="text-gray-500">How it shows up:</span> {entry.howItShowsUp}</p>}
                {entry.howItHelps && <p className="text-sm text-gray-300"><span className="text-gray-500">How it helps:</span> {entry.howItHelps}</p>}
                {entry.barriersToOwning && <p className="text-sm text-gray-300"><span className="text-gray-500">Barriers:</span> {entry.barriersToOwning}</p>}
                {entry.compassionateAffirmation && <p className="text-sm text-gray-300"><span className="text-gray-500">Affirmation:</span> {entry.compassionateAffirmation}</p>}
                {entry.whenINeedToRemember && <p className="text-sm text-gray-300"><span className="text-gray-500">Remember when:</span> {entry.whenINeedToRemember}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-gray-400 italic text-sm">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
