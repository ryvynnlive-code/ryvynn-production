'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CHECKFACTS_KEY = 'nxx-private-checkfacts-encrypted';

interface CheckFactsEntry {
  id: string;
  date: string;
  situationOrTrigger: string;
  emotionAndIntensity: string;
  factsIKnow: string;
  assumptionsOrInterpretations: string;
  evidenceFor: string;
  evidenceAgainst: string;
  alternativeExplanations: string;
  revisedEmotionOrIntensity: string;
  whatIWillDo: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Check the Facts vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCheckFactsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CheckFactsEntry[]>([]);
  const [form, setForm] = useState({
    situationOrTrigger: '',
    emotionAndIntensity: '',
    factsIKnow: '',
    assumptionsOrInterpretations: '',
    evidenceFor: '',
    evidenceAgainst: '',
    alternativeExplanations: '',
    revisedEmotionOrIntensity: '',
    whatIWillDo: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(CHECKFACTS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load Check the Facts entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(next: CheckFactsEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(CHECKFACTS_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrTrigger.trim()) {
      setMessage('Please describe the situation or trigger.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: CheckFactsEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...form,
    };
    const next = [entry, ...entries].slice(0, 100);
    await saveEntries(next);
    setEntries(next);
    setForm({
      situationOrTrigger: '',
      emotionAndIntensity: '',
      factsIKnow: '',
      assumptionsOrInterpretations: '',
      evidenceFor: '',
      evidenceAgainst: '',
      alternativeExplanations: '',
      revisedEmotionOrIntensity: '',
      whatIWillDo: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setEntries(next);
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
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Check the Facts</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only practice for distinguishing facts from interpretations when emotions are intense.
            All data stays encrypted only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or trigger *</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What happened or what is prompting this emotion?"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotion and intensity (1-10)</label>
            <input
              type="text"
              value={form.emotionAndIntensity}
              onChange={(e) => setForm({ ...form, emotionAndIntensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Anxiety 8/10, Anger 6/10"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Facts I know (observable, verifiable)</label>
            <textarea
              value={form.factsIKnow}
              onChange={(e) => setForm({ ...form, factsIKnow: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What can be seen, heard, measured? Separate from interpretations."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Assumptions or interpretations</label>
            <textarea
              value={form.assumptionsOrInterpretations}
              onChange={(e) => setForm({ ...form, assumptionsOrInterpretations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What story am I telling myself about what this means?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence for my interpretation</label>
            <textarea
              value={form.evidenceFor}
              onChange={(e) => setForm({ ...form, evidenceFor: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What supports this view?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence against my interpretation</label>
            <textarea
              value={form.evidenceAgainst}
              onChange={(e) => setForm({ ...form, evidenceAgainst: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What does not fit or suggests another view?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Alternative explanations</label>
            <textarea
              value={form.alternativeExplanations}
              onChange={(e) => setForm({ ...form, alternativeExplanations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What else could be true?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Revised emotion or intensity</label>
            <input
              type="text"
              value={form.revisedEmotionOrIntensity}
              onChange={(e) => setForm({ ...form, revisedEmotionOrIntensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How does the emotion feel now? e.g. Concern 4/10"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What I will do</label>
            <textarea
              value={form.whatIWillDo}
              onChange={(e) => setForm({ ...form, whatIWillDo: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Action, skill, or next step based on the facts."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Kind words to yourself for doing this work."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn? How was this helpful?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional notes."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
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
                  <span className="text-xs text-gray-500">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-sm text-white font-medium mb-1">{entry.situationOrTrigger}</p>
                {entry.emotionAndIntensity && <p className="text-xs text-gray-400">Emotion: {entry.emotionAndIntensity}</p>}
                {entry.revisedEmotionOrIntensity && <p className="text-xs text-gray-400">Revised: {entry.revisedEmotionOrIntensity}</p>}
                {entry.whatIWillDo && <p className="text-xs text-gray-300 mt-1">Action: {entry.whatIWillDo}</p>}
                {entry.reflection && <p className="text-xs text-gray-400 mt-1 italic">{entry.reflection}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
