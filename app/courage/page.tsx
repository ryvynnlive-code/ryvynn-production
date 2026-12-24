'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COURAGE_KEY = 'nxx-private-courage-encrypted';

interface CourageEntry {
  id: string;
  date: string;
  title: string;
  situationOrChallenge: string;
  whatFeltCourageous: string;
  intensityOfCourage: string;
  fearsPresent: string;
  bodySensations: string;
  whatSupportedTheAction: string;
  outcomeOrLearning: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Courage & Bravery vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCouragePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CourageEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrChallenge: '',
    whatFeltCourageous: '',
    intensityOfCourage: '',
    fearsPresent: '',
    bodySensations: '',
    whatSupportedTheAction: '',
    outcomeOrLearning: '',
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
        const raw = localStorage.getItem(COURAGE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load courage entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: CourageEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(COURAGE_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: CourageEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrChallenge: '',
        whatFeltCourageous: '',
        intensityOfCourage: '',
        fearsPresent: '',
        bodySensations: '',
        whatSupportedTheAction: '',
        outcomeOrLearning: '',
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
          <h1 className="text-3xl font-bold mt-2">Moments of Courage & Bravery Vault</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only space to notice, honor, and record moments of courage so they become more available to you.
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
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g., Speaking up in the meeting, asking for help"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was the situation or challenge?</label>
            <textarea
              value={form.situationOrChallenge}
              onChange={(e) => setForm({ ...form, situationOrChallenge: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Describe the context that required courage..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What felt courageous about this?</label>
            <textarea
              value={form.whatFeltCourageous}
              onChange={(e) => setForm({ ...form, whatFeltCourageous: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="The action, the vulnerability, the choice made despite fear..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of courage (1–10)</label>
              <input
                type="text"
                value={form.intensityOfCourage}
                onChange={(e) => setForm({ ...form, intensityOfCourage: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Fears present</label>
              <input
                type="text"
                value={form.fearsPresent}
                onChange={(e) => setForm({ ...form, fearsPresent: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="Rejection, failure, judgment..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <input
              type="text"
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Heart racing, tight chest, grounded feet..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the courageous action?</label>
            <textarea
              value={form.whatSupportedTheAction}
              onChange={(e) => setForm({ ...form, whatSupportedTheAction: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Values, people, skills, preparation, breath..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or learning</label>
            <textarea
              value={form.outcomeOrLearning}
              onChange={(e) => setForm({ ...form, outcomeOrLearning: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What happened, what you learned about yourself..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note (optional)</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Kind acknowledgment of the effort and vulnerability..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How this moment of courage can inform future choices..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Courage Moment'}
          </button>
        </form>

        <div className="space-y-4 mt-10">
          <h2 className="text-xl font-semibold">Your Private Moments of Courage</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No courage moments logged yet. Everything stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Moment of Courage'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrChallenge && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Situation:</span> {entry.situationOrChallenge}</p>
                )}
                {entry.whatFeltCourageous && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Courageous act:</span> {entry.whatFeltCourageous}</p>
                )}
                {entry.intensityOfCourage && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfCourage}</p>
                )}
                {entry.fearsPresent && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Fears:</span> {entry.fearsPresent}</p>
                )}
                {entry.outcomeOrLearning && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Learning:</span> {entry.outcomeOrLearning}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mt-2 italic">{entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
