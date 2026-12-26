'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const LETTINGGO_KEY = 'nxx-private-lettinggo-encrypted';

interface LettingGoEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatWasHeldTight: string;
  whatBroughtLettingGo: string;
  whatWasReleased: string;
  intensityOfLettingGo: string;
  bodySensations: string;
  emotionsPresent: string;
  howReleaseOpenedSpace: string;
  whatSupportedTheLettingGo: string;
  resistanceOrHoldingOn: string;
  afterEffectOrSpaceOpened: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Letting Go & Release vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateLettingGoPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<LettingGoEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatWasHeldTight: '',
    whatBroughtLettingGo: '',
    whatWasReleased: '',
    intensityOfLettingGo: '',
    bodySensations: '',
    emotionsPresent: '',
    howReleaseOpenedSpace: '',
    whatSupportedTheLettingGo: '',
    resistanceOrHoldingOn: '',
    afterEffectOrSpaceOpened: '',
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
        const raw = localStorage.getItem(LETTINGGO_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load lettinggo entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: LettingGoEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(LETTINGGO_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.whatWasReleased.trim()) {
      setMessage('Please add at least a title or what was released.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: LettingGoEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatWasHeldTight: '',
        whatBroughtLettingGo: '',
        whatWasReleased: '',
        intensityOfLettingGo: '',
        bodySensations: '',
        emotionsPresent: '',
        howReleaseOpenedSpace: '',
        whatSupportedTheLettingGo: '',
        resistanceOrHoldingOn: '',
        afterEffectOrSpaceOpened: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Private entry saved on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this private entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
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
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2">Moments of Letting Go & Release</h1>
          <p className="text-gray-400 mt-1">
            A private, device-only space to notice, honor, and record moments of release, surrender, and letting go.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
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
              placeholder="A short name for this moment of letting go"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening when you began to release?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was held tightly</label>
            <textarea
              value={form.whatWasHeldTight}
              onChange={(e) => setForm({ ...form, whatWasHeldTight: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What were you holding tightly (thought, feeling, outcome, identity...)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the release</label>
            <textarea
              value={form.whatBroughtLettingGo}
              onChange={(e) => setForm({ ...form, whatBroughtLettingGo: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What supported the letting go (breath, permission, ritual, time, support...)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was released</label>
            <textarea
              value={form.whatWasReleased}
              onChange={(e) => setForm({ ...form, whatWasReleased: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you release or set down?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of release (1–10)</label>
            <input
              type="text"
              value={form.intensityOfLettingGo}
              onChange={(e) => setForm({ ...form, intensityOfLettingGo: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How complete or gentle was the release?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you notice in the body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What feelings accompanied the release?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How release opened space</label>
            <textarea
              value={form.howReleaseOpenedSpace}
              onChange={(e) => setForm({ ...form, howReleaseOpenedSpace: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How did the release open space or change something for you?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped the letting go</label>
            <textarea
              value={form.whatSupportedTheLettingGo}
              onChange={(e) => setForm({ ...form, whatSupportedTheLettingGo: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What helped you let go (practice, support, permission, body...)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Resistance or holding on</label>
            <textarea
              value={form.resistanceOrHoldingOn}
              onChange={(e) => setForm({ ...form, resistanceOrHoldingOn: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What resistance or holding on remained?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effect or space opened</label>
            <textarea
              value={form.afterEffectOrSpaceOpened}
              onChange={(e) => setForm({ ...form, afterEffectOrSpaceOpened: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What space, lightness, or shift opened afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind note to yourself about this moment of release..."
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
          <h2 className="text-xl font-semibold">Your private moments of letting go</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. When you notice a moment of release or letting go, you can record it here.</p>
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
                {entry.whatWasReleased && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Released:</span> {entry.whatWasReleased}</p>
                )}
                {entry.whatBroughtLettingGo && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Supported release:</span> {entry.whatBroughtLettingGo}</p>
                )}
                {entry.intensityOfLettingGo && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfLettingGo}</p>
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
