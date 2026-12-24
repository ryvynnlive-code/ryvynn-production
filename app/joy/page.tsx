'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const JOY_KEY = 'nxx-private-joy-encrypted';

interface JoyEntry {
  id: string;
  date: string;
  title: string;
  momentDescription: string;
  joySource: string;
  intensityOfJoy: string;
  bodySensations: string;
  emotionsPresent: string;
  howToRecreateOrSavor: string;
  gratitudeForMoment: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Joy & Pleasure vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateJoyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<JoyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    momentDescription: '',
    joySource: '',
    intensityOfJoy: '',
    bodySensations: '',
    emotionsPresent: '',
    howToRecreateOrSavor: '',
    gratitudeForMoment: '',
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
        const raw = localStorage.getItem(JOY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load joy entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: JoyEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(JOY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: JoyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        momentDescription: '',
        joySource: '',
        intensityOfJoy: '',
        bodySensations: '',
        emotionsPresent: '',
        howToRecreateOrSavor: '',
        gratitudeForMoment: '',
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
          <h1 className="text-3xl font-bold mt-2">Moments of Joy & Pleasure Vault</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only space to notice, savor, and record moments of joy, delight, and pleasure so they become more available to you.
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
              placeholder="e.g., Morning coffee light, friend’s laugh, warm shower"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was the moment?</label>
            <textarea
              value={form.momentDescription}
              onChange={(e) => setForm({ ...form, momentDescription: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Describe the moment of joy or pleasure as it happened..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What made it joyful or pleasurable?</label>
            <textarea
              value={form.joySource}
              onChange={(e) => setForm({ ...form, joySource: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="The source — sensory, relational, achievement, nature, creativity, etc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of joy (1–10)</label>
              <input
                type="text"
                value={form.intensityOfJoy}
                onChange={(e) => setForm({ ...form, intensityOfJoy: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
              <input
                type="text"
                value={form.bodySensations}
                onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="Warmth, lightness, smile, expansion..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <input
              type="text"
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Delight, contentment, gratitude, excitement, peace..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How can I recreate or savor this more?</label>
            <textarea
              value={form.howToRecreateOrSavor}
              onChange={(e) => setForm({ ...form, howToRecreateOrSavor: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Small ways to notice or invite similar moments..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Gratitude for this moment</label>
            <textarea
              value={form.gratitudeForMoment}
              onChange={(e) => setForm({ ...form, gratitudeForMoment: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What I appreciate about this experience..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note (optional)</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Kind words to yourself about allowing joy..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What this moment teaches me or how it feels to notice it..."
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
            {saving ? 'Saving privately...' : 'Save Joy Moment'}
          </button>
        </form>

        <div className="space-y-4 mt-10">
          <h2 className="text-xl font-semibold">Your Private Moments of Joy</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No joy moments logged yet. Everything stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Moment of Joy'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.momentDescription && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Moment:</span> {entry.momentDescription}</p>
                )}
                {entry.joySource && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Source:</span> {entry.joySource}</p>
                )}
                {entry.intensityOfJoy && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfJoy}/10</p>
                )}
                {entry.howToRecreateOrSavor && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Savor / Recreate:</span> {entry.howToRecreateOrSavor}</p>
                )}
                {entry.gratitudeForMoment && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Gratitude:</span> {entry.gratitudeForMoment}</p>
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
