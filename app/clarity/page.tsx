'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CLARITY_KEY = 'nxx-private-clarity-encrypted';

interface ClarityEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltUnclear: string;
  whatBroughtClarity: string;
  keyInsightOrSeeing: string;
  intensityOfClarity: string;
  bodySensations: string;
  emotionsPresent: string;
  howDiscernmentGuidedAction: string;
  whatSupportedTheClarity: string;
  challengesOrConfusion: string;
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
      'Set a private passphrase for your encrypted Moments of Clarity & Discernment vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateClarityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ClarityEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltUnclear: '',
    whatBroughtClarity: '',
    keyInsightOrSeeing: '',
    intensityOfClarity: '',
    bodySensations: '',
    emotionsPresent: '',
    howDiscernmentGuidedAction: '',
    whatSupportedTheClarity: '',
    challengesOrConfusion: '',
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
        const raw = localStorage.getItem(CLARITY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load clarity entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: ClarityEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(CLARITY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.keyInsightOrSeeing.trim()) {
      setMessage('Please add at least a title or key insight.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: ClarityEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltUnclear: '',
        whatBroughtClarity: '',
        keyInsightOrSeeing: '',
        intensityOfClarity: '',
        bodySensations: '',
        emotionsPresent: '',
        howDiscernmentGuidedAction: '',
        whatSupportedTheClarity: '',
        challengesOrConfusion: '',
        outcomeOrAfterEffect: '',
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
          <h1 className="text-3xl font-bold mt-2">Moments of Clarity & Discernment</h1>
          <p className="text-gray-400 mt-1">
            A private, device-only space to notice, honor, and record moments of clear seeing, wise discernment, and insight.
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
              placeholder="A short name for this moment of clarity"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening when clarity appeared?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What felt unclear</label>
            <textarea
              value={form.whatFeltUnclear}
              onChange={(e) => setForm({ ...form, whatFeltUnclear: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was foggy, confusing, or uncertain?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What brought clarity</label>
            <textarea
              value={form.whatBroughtClarity}
              onChange={(e) => setForm({ ...form, whatBroughtClarity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What helped the seeing become clear (pause, question, body, conversation, practice...)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Key insight or seeing</label>
            <textarea
              value={form.keyInsightOrSeeing}
              onChange={(e) => setForm({ ...form, keyInsightOrSeeing: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What became clear? What did you see or understand?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of clarity (1–10)</label>
            <input
              type="text"
              value={form.intensityOfClarity}
              onChange={(e) => setForm({ ...form, intensityOfClarity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How strong or settled was the clarity?"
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
              placeholder="What feelings accompanied the clarity?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How discernment guided action</label>
            <textarea
              value={form.howDiscernmentGuidedAction}
              onChange={(e) => setForm({ ...form, howDiscernmentGuidedAction: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How did this clarity shape a choice, pause, or next step?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the clarity</label>
            <textarea
              value={form.whatSupportedTheClarity}
              onChange={(e) => setForm({ ...form, whatSupportedTheClarity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Resources, practices, people, or conditions that helped"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenges or residual confusion</label>
            <textarea
              value={form.challengesOrConfusion}
              onChange={(e) => setForm({ ...form, challengesOrConfusion: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What still felt unclear or what resistance appeared?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or after-effect</label>
            <textarea
              value={form.outcomeOrAfterEffect}
              onChange={(e) => setForm({ ...form, outcomeOrAfterEffect: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What shifted afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind note to yourself about this moment of seeing..."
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
          <h2 className="text-xl font-semibold">Your private moments of clarity</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. When you notice a moment of clear seeing or wise discernment, you can record it here.</p>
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
                {entry.keyInsightOrSeeing && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Insight:</span> {entry.keyInsightOrSeeing}</p>
                )}
                {entry.whatBroughtClarity && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Brought clarity:</span> {entry.whatBroughtClarity}</p>
                )}
                {entry.intensityOfClarity && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfClarity}</p>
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
