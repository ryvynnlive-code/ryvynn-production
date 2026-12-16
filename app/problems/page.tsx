'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const PROBLEMS_KEY = 'nxx-private-problems-encrypted';

interface ProblemEntry {
  id: string;
  date: string;
  problemOrChallenge: string;
  contextOrStakes: string;
  emotionsInvolved: string;
  optionsConsidered: string;
  valuesAlignment: string;
  chosenPath: string;
  whyChosen: string;
  potentialObstacles: string;
  supportNeeded: string;
  outcomeOrReflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Problem-Solving & Decision vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateProblemsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ProblemEntry[]>([]);
  const [form, setForm] = useState({
    problemOrChallenge: '',
    contextOrStakes: '',
    emotionsInvolved: '',
    optionsConsidered: '',
    valuesAlignment: '',
    chosenPath: '',
    whyChosen: '',
    potentialObstacles: '',
    supportNeeded: '',
    outcomeOrReflection: '',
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
        const stored = localStorage.getItem(PROBLEMS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load problem entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: ProblemEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(PROBLEMS_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.problemOrChallenge.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: ProblemEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      problemOrChallenge: '',
      contextOrStakes: '',
      emotionsInvolved: '',
      optionsConsidered: '',
      valuesAlignment: '',
      chosenPath: '',
      whyChosen: '',
      potentialObstacles: '',
      supportNeeded: '',
      outcomeOrReflection: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Problem-Solving & Decisions</h1>
          <p className="text-gray-400 text-sm">
            Private space to clarify challenges, weigh options against your values, choose a path, anticipate obstacles, and reflect on outcomes. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Problem or challenge</label>
            <textarea
              value={form.problemOrChallenge}
              onChange={(e) => setForm({ ...form, problemOrChallenge: e.target.value })}
              placeholder="What is the situation or decision in front of you?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or stakes</label>
            <textarea
              value={form.contextOrStakes}
              onChange={(e) => setForm({ ...form, contextOrStakes: e.target.value })}
              placeholder="What is at stake? Relevant background or timing."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions involved</label>
            <textarea
              value={form.emotionsInvolved}
              onChange={(e) => setForm({ ...form, emotionsInvolved: e.target.value })}
              placeholder="What feelings are present as you consider this?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Options considered</label>
            <textarea
              value={form.optionsConsidered}
              onChange={(e) => setForm({ ...form, optionsConsidered: e.target.value })}
              placeholder="List the realistic options you are weighing."
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Values alignment</label>
            <textarea
              value={form.valuesAlignment}
              onChange={(e) => setForm({ ...form, valuesAlignment: e.target.value })}
              placeholder="How does each option connect (or not) to what matters most to you?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Chosen path</label>
            <textarea
              value={form.chosenPath}
              onChange={(e) => setForm({ ...form, chosenPath: e.target.value })}
              placeholder="The option you are selecting (or leaning toward)."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Why chosen</label>
            <textarea
              value={form.whyChosen}
              onChange={(e) => setForm({ ...form, whyChosen: e.target.value })}
              placeholder="The reasons this path fits best right now."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Potential obstacles</label>
            <textarea
              value={form.potentialObstacles}
              onChange={(e) => setForm({ ...form, potentialObstacles: e.target.value })}
              placeholder="What might get in the way, and how you might meet it."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Support needed</label>
            <textarea
              value={form.supportNeeded}
              onChange={(e) => setForm({ ...form, supportNeeded: e.target.value })}
              placeholder="People, resources, or conditions that would help."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or reflection</label>
            <textarea
              value={form.outcomeOrReflection}
              onChange={(e) => setForm({ ...form, outcomeOrReflection: e.target.value })}
              placeholder="Later note on how it went, or current reflection on the process."
              rows={2}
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
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <h3 className="font-medium text-white mb-3">{entry.problemOrChallenge}</h3>
                {entry.contextOrStakes && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Context:</span> {entry.contextOrStakes}</p>
                )}
                {entry.emotionsInvolved && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotionsInvolved}</p>
                )}
                {entry.optionsConsidered && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Options:</span> {entry.optionsConsidered}</p>
                )}
                {entry.valuesAlignment && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Values:</span> {entry.valuesAlignment}</p>
                )}
                {entry.chosenPath && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Chosen:</span> {entry.chosenPath}</p>
                )}
                {entry.whyChosen && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Why:</span> {entry.whyChosen}</p>
                )}
                {entry.potentialObstacles && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Obstacles:</span> {entry.potentialObstacles}</p>
                )}
                {entry.supportNeeded && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Support:</span> {entry.supportNeeded}</p>
                )}
                {entry.outcomeOrReflection && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Outcome / reflection:</span> {entry.outcomeOrReflection}</p>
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
