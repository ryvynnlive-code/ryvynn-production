'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COMPASSION_BREAK_KEY = 'nxx-private-compassion-break-encrypted';

interface CompassionBreakEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  mindfulnessOfSuffering: string;
  commonHumanity: string;
  selfKindnessPhraseOrAction: string;
  intensityOfSufferingBefore: string;
  intensityOfSufferingAfter: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelped: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Compassion Break Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCompassionBreakPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CompassionBreakEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    mindfulnessOfSuffering: '',
    commonHumanity: '',
    selfKindnessPhraseOrAction: '',
    intensityOfSufferingBefore: '',
    intensityOfSufferingAfter: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelped: '',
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
        const raw = localStorage.getItem(COMPASSION_BREAK_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load compassion break entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: CompassionBreakEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(COMPASSION_BREAK_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: CompassionBreakEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrTrigger: '',
        mindfulnessOfSuffering: '',
        commonHumanity: '',
        selfKindnessPhraseOrAction: '',
        intensityOfSufferingBefore: '',
        intensityOfSufferingAfter: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelped: '',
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
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-ryvynn-purple">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Compassion Break Practice</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to practice the three components of self-compassion in moments of suffering: mindfulness of pain, common humanity, and self-kindness.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950/50 border border-green-800 rounded-lg text-green-300 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this compassion break"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What is happening or what triggered the suffering?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Mindfulness of Suffering</label>
            <textarea
              value={form.mindfulnessOfSuffering}
              onChange={(e) => setForm({ ...form, mindfulnessOfSuffering: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="This is a moment of suffering... (acknowledge the pain without judgment)"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Common Humanity</label>
            <textarea
              value={form.commonHumanity}
              onChange={(e) => setForm({ ...form, commonHumanity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Suffering is a part of life / I am not alone in this..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Kindness Phrase or Action</label>
            <textarea
              value={form.selfKindnessPhraseOrAction}
              onChange={(e) => setForm({ ...form, selfKindnessPhraseOrAction: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="May I be kind to myself / soothing words, touch, or action"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of Suffering Before (1-10)</label>
              <input
                type="text"
                value={form.intensityOfSufferingBefore}
                onChange={(e) => setForm({ ...form, intensityOfSufferingBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of Suffering After (1-10)</label>
              <input
                type="text"
                value={form.intensityOfSufferingAfter}
                onChange={(e) => setForm({ ...form, intensityOfSufferingAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What do you notice in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions Present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Emotions you notice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What supported you during this practice?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you learn or notice?"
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
            {saving ? 'Saving privately...' : 'Save Compassion Break Entry'}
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
                  <div>
                    <p className="font-medium">{entry.title || 'Compassion Break'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrTrigger && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Situation:</span> {entry.situationOrTrigger}</p>
                )}
                {entry.mindfulnessOfSuffering && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Mindfulness:</span> {entry.mindfulnessOfSuffering}</p>
                )}
                {entry.commonHumanity && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Common Humanity:</span> {entry.commonHumanity}</p>
                )}
                {entry.selfKindnessPhraseOrAction && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Self-Kindness:</span> {entry.selfKindnessPhraseOrAction}</p>
                )}
                {(entry.intensityOfSufferingBefore || entry.intensityOfSufferingAfter) && (
                  <p className="text-sm text-gray-300 mb-1">
                    <span className="text-gray-500">Intensity:</span> {entry.intensityOfSufferingBefore || '?'} → {entry.intensityOfSufferingAfter || '?'}
                  </p>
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
