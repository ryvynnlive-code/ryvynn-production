'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EFFICACY_KEY = 'nxx-private-efficacy-encrypted';

interface EfficacyEntry {
  id: string;
  date: string;
  title: string;
  situationOrChallenge: string;
  actionOrChoiceIMade: string;
  whatMadeThisAgency: string;
  valuesOrNeedsServed: string;
  outcomeOrWhatHappened: string;
  bodySensationsOrFeelings: string;
  whatThisShowsAboutMyCapacity: string;
  howICanDrawOnThisNextTime: string;
  intensityOfSelfEfficacyBefore: string;
  intensityOfSelfEfficacyAfter: string;
  selfCompassionOrAcknowledgment: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Evidence of Agency & Self-Efficacy vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateEfficacyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<EfficacyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrChallenge: '',
    actionOrChoiceIMade: '',
    whatMadeThisAgency: '',
    valuesOrNeedsServed: '',
    outcomeOrWhatHappened: '',
    bodySensationsOrFeelings: '',
    whatThisShowsAboutMyCapacity: '',
    howICanDrawOnThisNextTime: '',
    intensityOfSelfEfficacyBefore: '',
    intensityOfSelfEfficacyAfter: '',
    selfCompassionOrAcknowledgment: '',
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
        const raw = localStorage.getItem(EFFICACY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load efficacy entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: EfficacyEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(EFFICACY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: EfficacyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrChallenge: '',
        actionOrChoiceIMade: '',
        whatMadeThisAgency: '',
        valuesOrNeedsServed: '',
        outcomeOrWhatHappened: '',
        bodySensationsOrFeelings: '',
        whatThisShowsAboutMyCapacity: '',
        howICanDrawOnThisNextTime: '',
        intensityOfSelfEfficacyBefore: '',
        intensityOfSelfEfficacyAfter: '',
        selfCompassionOrAcknowledgment: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Evidence of Agency & Self-Efficacy</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to collect real examples of times you exercised choice, took action aligned with your values, or demonstrated capacity — especially in difficult moments. Reviewing these strengthens self-efficacy for recovery, trauma healing, and daily life.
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
              placeholder="A short name for this example of agency"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or challenge</label>
            <textarea
              value={form.situationOrChallenge}
              onChange={(e) => setForm({ ...form, situationOrChallenge: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What difficult situation, craving, conflict, fear, or decision were you facing?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Action or choice I made</label>
            <textarea
              value={form.actionOrChoiceIMade}
              onChange={(e) => setForm({ ...form, actionOrChoiceIMade: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you actually do, say, choose, or refrain from doing?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What made this an act of agency</label>
            <textarea
              value={form.whatMadeThisAgency}
              onChange={(e) => setForm({ ...form, whatMadeThisAgency: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How did this reflect choice, ownership, or alignment with your values rather than pure reaction or external pressure?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Values or needs served</label>
            <textarea
              value={form.valuesOrNeedsServed}
              onChange={(e) => setForm({ ...form, valuesOrNeedsServed: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Which personal values, needs, or recovery goals did this action honor?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or what happened</label>
            <textarea
              value={form.outcomeOrWhatHappened}
              onChange={(e) => setForm({ ...form, outcomeOrWhatHappened: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What resulted, even if imperfect? What did you learn?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations or feelings</label>
            <textarea
              value={form.bodySensationsOrFeelings}
              onChange={(e) => setForm({ ...form, bodySensationsOrFeelings: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How did it feel in your body before, during, or after?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What this shows about my capacity</label>
            <textarea
              value={form.whatThisShowsAboutMyCapacity}
              onChange={(e) => setForm({ ...form, whatThisShowsAboutMyCapacity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What strength, skill, or resource does this example reveal that you already possess?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How I can draw on this next time</label>
            <textarea
              value={form.howICanDrawOnThisNextTime}
              onChange={(e) => setForm({ ...form, howICanDrawOnThisNextTime: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What reminder, small step, or inner resource can you call on in a similar future moment?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Self-efficacy intensity before recalling (1-10)</label>
              <input
                type="text"
                value={form.intensityOfSelfEfficacyBefore}
                onChange={(e) => setForm({ ...form, intensityOfSelfEfficacyBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Self-efficacy intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityOfSelfEfficacyAfter}
                onChange={(e) => setForm({ ...form, intensityOfSelfEfficacyAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion or acknowledgment</label>
            <textarea
              value={form.selfCompassionOrAcknowledgment}
              onChange={(e) => setForm({ ...form, selfCompassionOrAcknowledgment: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What would you say to yourself about this evidence of your capacity?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any additional insights, patterns, or gentle observations"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to keep private with this entry"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Entry Privately'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Evidence of Agency</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. When you are ready, record one real example of your agency — even a small one.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                    {entry.title && <h3 className="font-medium">{entry.title}</h3>}
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrChallenge && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Situation:</span> {entry.situationOrChallenge}</p>
                )}
                {entry.actionOrChoiceIMade && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Action:</span> {entry.actionOrChoiceIMade}</p>
                )}
                {entry.whatThisShowsAboutMyCapacity && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Capacity shown:</span> {entry.whatThisShowsAboutMyCapacity}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mt-2">{entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
