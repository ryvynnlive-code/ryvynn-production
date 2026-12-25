'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const GROWTH_KEY = 'nxx-private-growth-encrypted';

interface GrowthEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatWasLearned: string;
  howIGrewOrChanged: string;
  intensityOfGrowth: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheGrowth: string;
  challengesOrResistance: string;
  outcomeOrAfterEffect: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Growth & Learning vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateGrowthPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<GrowthEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatWasLearned: '',
    howIGrewOrChanged: '',
    intensityOfGrowth: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheGrowth: '',
    challengesOrResistance: '',
    outcomeOrAfterEffect: '',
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
        const raw = localStorage.getItem(GROWTH_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load growth entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: GrowthEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(GROWTH_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: GrowthEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatWasLearned: '',
        howIGrewOrChanged: '',
        intensityOfGrowth: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheGrowth: '',
        challengesOrResistance: '',
        outcomeOrAfterEffect: '',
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
        <p className="text-gray-400">Loading private sanctuary...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-ryvynn-purple hover:underline">
            ← Back to Sanctuary
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2">Moments of Growth & Learning</h1>
        <p className="text-gray-400 mb-4">
          A private, device-only space to notice, honor, and record moments of learning, personal growth, and evolution — including new insights, skills, perspectives, or ways of being that emerged even through challenge.
          Nothing is sent to any server. Everything stays encrypted only on this device.
        </p>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-green-900/30 border border-green-800 text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A short name for this moment of growth..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening? What invited or challenged growth?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was learned</label>
            <textarea
              value={form.whatWasLearned}
              onChange={(e) => setForm({ ...form, whatWasLearned: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What insight, skill, or understanding emerged?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How I grew or changed</label>
            <textarea
              value={form.howIGrewOrChanged}
              onChange={(e) => setForm({ ...form, howIGrewOrChanged: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="In what ways did I shift, expand, or evolve?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of growth (1–10)</label>
            <input
              type="text"
              value={form.intensityOfGrowth}
              onChange={(e) => setForm({ ...form, intensityOfGrowth: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How strong or significant did the growth feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you notice in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What feelings accompanied this growth?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the growth</label>
            <textarea
              value={form.whatSupportedTheGrowth}
              onChange={(e) => setForm({ ...form, whatSupportedTheGrowth: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What helped you learn, open, or evolve?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenges or resistance</label>
            <textarea
              value={form.challengesOrResistance}
              onChange={(e) => setForm({ ...form, challengesOrResistance: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What made growth difficult or what resistance showed up?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or after-effect</label>
            <textarea
              value={form.outcomeOrAfterEffect}
              onChange={(e) => setForm({ ...form, outcomeOrAfterEffect: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What changed afterward or what lingered?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind note to yourself about this growth..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any further reflections..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to remember..."
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving privately...' : 'Save private entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your private moments of growth</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. When you notice a moment of learning or personal evolution, you can record it here.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Untitled moment'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrContext && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Context:</span> {entry.situationOrContext}</p>
                )}
                {entry.whatWasLearned && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Learned:</span> {entry.whatWasLearned}</p>
                )}
                {entry.howIGrewOrChanged && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Growth:</span> {entry.howIGrewOrChanged}</p>
                )}
                {entry.intensityOfGrowth && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfGrowth}</p>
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
