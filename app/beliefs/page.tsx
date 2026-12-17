'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const BELIEFS_KEY = 'nxx-private-core-beliefs-encrypted';

interface BeliefEntry {
  id: string;
  date: string;
  beliefNameOrTheme: string;
  coreBeliefStatement: string;
  originsOrEvidenceFor: string;
  evidenceAgainst: string;
  emotionsAndImpact: string;
  healthierAlternative: string;
  practicePlan: string;
  progressNotes: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Core Beliefs vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCoreBeliefsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<BeliefEntry[]>([]);
  const [form, setForm] = useState({
    beliefNameOrTheme: '',
    coreBeliefStatement: '',
    originsOrEvidenceFor: '',
    evidenceAgainst: '',
    emotionsAndImpact: '',
    healthierAlternative: '',
    practicePlan: '',
    progressNotes: '',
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
        const raw = localStorage.getItem(BELIEFS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        setMessage('Unable to decrypt existing entries. Passphrase may have changed.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: BeliefEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(BELIEFS_KEY, encrypted);
      setEntries(updated);
      setForm({
        beliefNameOrTheme: '',
        coreBeliefStatement: '',
        originsOrEvidenceFor: '',
        evidenceAgainst: '',
        emotionsAndImpact: '',
        healthierAlternative: '',
        practicePlan: '',
        progressNotes: '',
        reflection: '',
        notes: '',
      });
      setMessage('Entry saved privately on this device.');
    } catch (err) {
      setMessage('Save failed. Please try again.');
    }
    setSaving(false);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const updated = entries.filter((e) => e.id !== id);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(BELIEFS_KEY, encrypted);
      setEntries(updated);
      setMessage('Entry deleted.');
    } catch {
      setMessage('Delete failed.');
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault...</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Core Beliefs Vault</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only space to identify, examine, and gently update core beliefs. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={saveEntry} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Belief name or theme</label>
            <input
              type="text"
              value={form.beliefNameOrTheme}
              onChange={(e) => setForm({ ...form, beliefNameOrTheme: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              placeholder="e.g. Unworthiness, Defectiveness, Abandonment"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Core belief statement</label>
            <textarea
              value={form.coreBeliefStatement}
              onChange={(e) => setForm({ ...form, coreBeliefStatement: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
              placeholder="I am..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Origins / evidence that supports it</label>
            <textarea
              value={form.originsOrEvidenceFor}
              onChange={(e) => setForm({ ...form, originsOrEvidenceFor: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Evidence against / counterexamples</label>
            <textarea
              value={form.evidenceAgainst}
              onChange={(e) => setForm({ ...form, evidenceAgainst: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Emotions and impact on life</label>
            <textarea
              value={form.emotionsAndImpact}
              onChange={(e) => setForm({ ...form, emotionsAndImpact: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Healthier alternative belief</label>
            <textarea
              value={form.healthierAlternative}
              onChange={(e) => setForm({ ...form, healthierAlternative: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
              placeholder="A more balanced or compassionate version..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Practice plan (how to strengthen the alternative)</label>
            <textarea
              value={form.practicePlan}
              onChange={(e) => setForm({ ...form, practicePlan: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Progress notes</label>
            <textarea
              value={form.progressNotes}
              onChange={(e) => setForm({ ...form, progressNotes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Belief Entry Privately'}
          </button>
        </form>

        {message && (
          <p className="text-center text-sm text-gray-300 mb-4">{message}</p>
        )}

        <div className="space-y-4">
          {entries.length === 0 ? (
            <p className="text-center text-gray-500 text-sm">No core belief entries yet. Begin exploring one above.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-white">{entry.beliefNameOrTheme || 'Untitled belief'}</h3>
                  <span className="text-xs text-gray-500">{entry.date}</span>
                </div>
                {entry.coreBeliefStatement && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Belief:</span> {entry.coreBeliefStatement}</p>
                )}
                {entry.healthierAlternative && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Alternative:</span> {entry.healthierAlternative}</p>
                )}
                {entry.progressNotes && (
                  <p className="text-sm text-gray-400 line-clamp-2">{entry.progressNotes}</p>
                )}
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="mt-2 text-xs text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
