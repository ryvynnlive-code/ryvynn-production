'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EVENING_KEY = 'nxx-private-evening-encrypted';

interface EveningEntry {
  id: string;
  date: string;
  whatWentWell: string;
  whatWasHard: string;
  emotionsNoticed: string;
  bodySensations: string;
  whatILearned: string;
  selfCompassionNote: string;
  intentionForTomorrow: string;
  dayRating: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Evening Review vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateEveningPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<EveningEntry[]>([]);
  const [form, setForm] = useState({
    whatWentWell: '',
    whatWasHard: '',
    emotionsNoticed: '',
    bodySensations: '',
    whatILearned: '',
    selfCompassionNote: '',
    intentionForTomorrow: '',
    dayRating: '',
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
        const stored = localStorage.getItem(EVENING_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load evening entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: EveningEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(EVENING_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.whatWentWell.trim() && !form.whatWasHard.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: EveningEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      whatWentWell: '',
      whatWasHard: '',
      emotionsNoticed: '',
      bodySensations: '',
      whatILearned: '',
      selfCompassionNote: '',
      intentionForTomorrow: '',
      dayRating: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Evening Review & Integration</h1>
          <p className="text-gray-400 text-sm">
            Private space to integrate the day: notice what went well and what was hard, track emotions and body sensations, offer self-compassion, set a gentle intention, and record learning. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">What went well today</label>
            <textarea
              value={form.whatWentWell}
              onChange={(e) => setForm({ ...form, whatWentWell: e.target.value })}
              placeholder="Moments, efforts, or outcomes you want to acknowledge."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was hard today</label>
            <textarea
              value={form.whatWasHard}
              onChange={(e) => setForm({ ...form, whatWasHard: e.target.value })}
              placeholder="Challenges, triggers, or difficult moments you faced."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions noticed</label>
            <textarea
              value={form.emotionsNoticed}
              onChange={(e) => setForm({ ...form, emotionsNoticed: e.target.value })}
              placeholder="Feelings that showed up, and where you felt them."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              placeholder="Any physical sensations, tension, ease, or energy shifts."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I learned or noticed</label>
            <textarea
              value={form.whatILearned}
              onChange={(e) => setForm({ ...form, whatILearned: e.target.value })}
              placeholder="Patterns, insights, or small realizations from the day."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              placeholder="A kind message to yourself about today."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intention for tomorrow</label>
            <textarea
              value={form.intentionForTomorrow}
              onChange={(e) => setForm({ ...form, intentionForTomorrow: e.target.value })}
              placeholder="A gentle focus or quality you want to carry forward."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Overall day rating (1–10)</label>
            <input
              type="number"
              min="1"
              max="10"
              value={form.dayRating}
              onChange={(e) => setForm({ ...form, dayRating: e.target.value })}
              placeholder="How did the day feel overall?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately'}
          </button>
          {message && <p className="text-sm text-green-400 text-center">{message}</p>}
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
                <p className="text-xs text-gray-500 mb-2">{entry.date} {entry.dayRating && `· Rating: ${entry.dayRating}/10`}</p>
                {entry.whatWentWell && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Went well:</span> {entry.whatWentWell}</p>
                )}
                {entry.whatWasHard && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Was hard:</span> {entry.whatWasHard}</p>
                )}
                {entry.emotionsNoticed && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotionsNoticed}</p>
                )}
                {entry.bodySensations && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>
                )}
                {entry.whatILearned && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Learned:</span> {entry.whatILearned}</p>
                )}
                {entry.selfCompassionNote && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Compassion:</span> {entry.selfCompassionNote}</p>
                )}
                {entry.intentionForTomorrow && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Tomorrow:</span> {entry.intentionForTomorrow}</p>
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
