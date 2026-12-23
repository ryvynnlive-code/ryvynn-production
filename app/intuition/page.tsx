'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const INTUITION_KEY = 'nxx-private-intuition-encrypted';

interface IntuitionEntry {
  id: string;
  date: string;
  title: string;
  situationOrQuestion: string;
  whatIntuitionSaid: string;
  bodySensationsOrGutFeel: string;
  rationalMindPerspective: string;
  whatIDidOrChose: string;
  outcomeOrLearning: string;
  intensityOfClarityBefore: string;
  intensityOfClarityAfter: string;
  whatHelpedAccessIntuition: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Intuition & Inner Wisdom vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateIntuitionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<IntuitionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrQuestion: '',
    whatIntuitionSaid: '',
    bodySensationsOrGutFeel: '',
    rationalMindPerspective: '',
    whatIDidOrChose: '',
    outcomeOrLearning: '',
    intensityOfClarityBefore: '',
    intensityOfClarityAfter: '',
    whatHelpedAccessIntuition: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(INTUITION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load intuition entries', e);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, user]);

  async function saveEntries(next: IntuitionEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(INTUITION_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const newEntry: IntuitionEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      situationOrQuestion: '',
      whatIntuitionSaid: '',
      bodySensationsOrGutFeel: '',
      rationalMindPerspective: '',
      whatIDidOrChose: '',
      outcomeOrLearning: '',
      intensityOfClarityBefore: '',
      intensityOfClarityAfter: '',
      whatHelpedAccessIntuition: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Intuition & Inner Wisdom entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this intuition entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Intuition & Inner Wisdom vault...</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Intuition & Inner Wisdom</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to notice gut feelings, consult your inner knowing, distinguish it from fear or habit, and learn from the outcomes of following (or not following) your intuition.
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
              placeholder="A short name for this intuition check"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or question</label>
            <textarea
              value={form.situationOrQuestion}
              onChange={(e) => setForm({ ...form, situationOrQuestion: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What decision, interaction, or situation are you consulting intuition about?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What intuition said</label>
            <textarea
              value={form.whatIntuitionSaid}
              onChange={(e) => setForm({ ...form, whatIntuitionSaid: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The quiet knowing, image, word, or pull that arose"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations or gut feel</label>
            <textarea
              value={form.bodySensationsOrGutFeel}
              onChange={(e) => setForm({ ...form, bodySensationsOrGutFeel: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Expansion, contraction, warmth, tension, lightness, heaviness..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Rational mind perspective</label>
            <textarea
              value={form.rationalMindPerspective}
              onChange={(e) => setForm({ ...form, rationalMindPerspective: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What logic, past experience, or fear is saying"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I did or chose</label>
            <textarea
              value={form.whatIDidOrChose}
              onChange={(e) => setForm({ ...form, whatIDidOrChose: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Followed intuition, overrode it, waited, gathered more info..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or learning</label>
            <textarea
              value={form.outcomeOrLearning}
              onChange={(e) => setForm({ ...form, outcomeOrLearning: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What happened, what you learned about your intuition, or what remains open"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Clarity intensity before (1–10)</label>
              <input
                type="text"
                value={form.intensityOfClarityBefore}
                onChange={(e) => setForm({ ...form, intensityOfClarityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Clarity intensity after (1–10)</label>
              <input
                type="text"
                value={form.intensityOfClarityAfter}
                onChange={(e) => setForm({ ...form, intensityOfClarityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped access intuition</label>
            <textarea
              value={form.whatHelpedAccessIntuition}
              onChange={(e) => setForm({ ...form, whatHelpedAccessIntuition: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Silence, walking, journaling, breath, nature, asking a question..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Kind words toward yourself for listening or for the uncertainty"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What are you taking with you about trusting or refining your inner wisdom?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-purple-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving privately...' : 'Save Intuition Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Begin consulting your inner wisdom above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">{entry.title || 'Untitled Intuition Check'}</h3>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.situationOrQuestion && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Situation:</span> {entry.situationOrQuestion}</p>
                  )}
                  {entry.whatIntuitionSaid && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intuition:</span> {entry.whatIntuitionSaid}</p>
                  )}
                  {entry.whatIDidOrChose && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Chose:</span> {entry.whatIDidOrChose}</p>
                  )}
                  {entry.outcomeOrLearning && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Learning:</span> {entry.outcomeOrLearning}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
