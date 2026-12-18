'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ACCEPTANCE_KEY = 'nxx-private-acceptance-encrypted';

interface AcceptanceEntry {
  id: string;
  date: string;
  situationOrReality: string;
  whatIAmResisting: string;
  factsICanAccept: string;
  willingnessPractice: string;
  intensityBefore: string;
  intensityAfter: string;
  whatHelpedIncreaseWillingness: string;
  bodySensations: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Radical Acceptance vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAcceptancePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AcceptanceEntry[]>([]);
  const [form, setForm] = useState({
    situationOrReality: '',
    whatIAmResisting: '',
    factsICanAccept: '',
    willingnessPractice: '',
    intensityBefore: '',
    intensityAfter: '',
    whatHelpedIncreaseWillingness: '',
    bodySensations: '',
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
        const stored = localStorage.getItem(ACCEPTANCE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load acceptance entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: AcceptanceEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(ACCEPTANCE_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrReality.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: AcceptanceEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      situationOrReality: '',
      whatIAmResisting: '',
      factsICanAccept: '',
      willingnessPractice: '',
      intensityBefore: '',
      intensityAfter: '',
      whatHelpedIncreaseWillingness: '',
      bodySensations: '',
      selfCompassionNote: '',
      reflection: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Radical Acceptance & Willingness</h1>
          <p className="text-gray-400 text-sm">
            A private space to practice accepting reality as it is, notice resistance, and build willingness. Everything stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/40 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or reality to accept</label>
            <textarea
              value={form.situationOrReality}
              onChange={(e) => setForm({ ...form, situationOrReality: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What is the situation or fact that is difficult to accept?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What am I resisting?</label>
            <textarea
              value={form.whatIAmResisting}
              onChange={(e) => setForm({ ...form, whatIAmResisting: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Thoughts, feelings, or actions of resistance..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Facts I can accept right now</label>
            <textarea
              value={form.factsICanAccept}
              onChange={(e) => setForm({ ...form, factsICanAccept: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What is true that I can acknowledge?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Willingness practice</label>
            <textarea
              value={form.willingnessPractice}
              onChange={(e) => setForm({ ...form, willingnessPractice: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How did you practice willingness or turning the mind?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Resistance intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Resistance intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="1-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped increase willingness</label>
            <textarea
              value={form.whatHelpedIncreaseWillingness}
              onChange={(e) => setForm({ ...form, whatHelpedIncreaseWillingness: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Specific actions, reminders, or practices..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Where and how did you notice sensation during the practice?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="A kind message to yourself about this difficulty..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn or notice?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Anything else..."
            />
          </div>
          <button
            type="submit"
            disabled={saving || !form.situationOrReality.trim()}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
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
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-sm"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <p className="text-sm mb-1"><span className="text-gray-400">Situation:</span> {entry.situationOrReality}</p>
                {entry.whatIAmResisting && <p className="text-sm mb-1"><span className="text-gray-400">Resisting:</span> {entry.whatIAmResisting}</p>}
                {entry.factsICanAccept && <p className="text-sm mb-1"><span className="text-gray-400">Facts accepted:</span> {entry.factsICanAccept}</p>}
                {entry.willingnessPractice && <p className="text-sm mb-1"><span className="text-gray-400">Willingness:</span> {entry.willingnessPractice}</p>}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                )}
                {entry.whatHelpedIncreaseWillingness && <p className="text-sm mb-1"><span className="text-gray-400">What helped:</span> {entry.whatHelpedIncreaseWillingness}</p>}
                {entry.bodySensations && <p className="text-sm mb-1"><span className="text-gray-400">Body:</span> {entry.bodySensations}</p>}
                {entry.selfCompassionNote && <p className="text-sm mb-1"><span className="text-gray-400">Compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm mb-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm text-gray-300">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
