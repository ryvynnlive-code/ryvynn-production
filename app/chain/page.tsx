'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CHAIN_KEY = 'nxx-private-chain-analysis-encrypted';

interface ChainEntry {
  id: string;
  date: string;
  titleOrBehavior: string;
  vulnerabilityFactors: string;
  promptingEvent: string;
  chainLinks: string;
  consequences: string;
  skillfulAlternatives: string;
  whatHelped: string;
  intensityOrRisk: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Behavioral Chain Analysis vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateChainAnalysisPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ChainEntry[]>([]);
  const [form, setForm] = useState({
    titleOrBehavior: '',
    vulnerabilityFactors: '',
    promptingEvent: '',
    chainLinks: '',
    consequences: '',
    skillfulAlternatives: '',
    whatHelped: '',
    intensityOrRisk: '',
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
        const raw = localStorage.getItem(CHAIN_KEY);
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
      const newEntry: ChainEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(CHAIN_KEY, encrypted);
      setEntries(updated);
      setForm({
        titleOrBehavior: '',
        vulnerabilityFactors: '',
        promptingEvent: '',
        chainLinks: '',
        consequences: '',
        skillfulAlternatives: '',
        whatHelped: '',
        intensityOrRisk: '',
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
      localStorage.setItem(CHAIN_KEY, encrypted);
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
          <Link href="/dashboard" className="text-gray-400 hover:text-white text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Behavioral Chain Analysis Vault</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only DBT-style chain analysis for problem behaviors or emotions. Map vulnerability factors, prompting events, links, consequences, and skillful alternatives. All data encrypted locally.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-gray-700 rounded text-sm">
            {message}
          </div>
        )}

        <form onSubmit={saveEntry} className="space-y-4 mb-8 bg-gray-950 p-6 rounded-lg border border-gray-800">
          <div>
            <label className="block text-sm font-medium mb-1">Title or Target Behavior / Emotion</label>
            <input
              type="text"
              value={form.titleOrBehavior}
              onChange={(e) => setForm({ ...form, titleOrBehavior: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="e.g., Urge to isolate, Anger outburst, Self-criticism spiral"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Vulnerability Factors</label>
            <textarea
              value={form.vulnerabilityFactors}
              onChange={(e) => setForm({ ...form, vulnerabilityFactors: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="Sleep, hunger, illness, recent stress, substances, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Prompting Event</label>
            <textarea
              value={form.promptingEvent}
              onChange={(e) => setForm({ ...form, promptingEvent: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="What started the chain?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Chain Links (thoughts, feelings, actions, sensations)</label>
            <textarea
              value={form.chainLinks}
              onChange={(e) => setForm({ ...form, chainLinks: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={3}
              placeholder="Sequence of what happened next..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Consequences (short- and long-term)</label>
            <textarea
              value={form.consequences}
              onChange={(e) => setForm({ ...form, consequences: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Skillful Alternatives / What I Could Do Differently</label>
            <textarea
              value={form.skillfulAlternatives}
              onChange={(e) => setForm({ ...form, skillfulAlternatives: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">What Helped or What I Actually Did</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Intensity or Risk Level (1-10)</label>
            <input
              type="text"
              value={form.intensityOrRisk}
              onChange={(e) => setForm({ ...form, intensityOrRisk: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="1-10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-white text-black font-semibold py-2 rounded hover:bg-gray-200 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Chain Analysis Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Chain Analyses ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Your first chain analysis will appear here.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.titleOrBehavior && (
                    <p className="font-medium">{entry.titleOrBehavior}</p>
                  )}
                  {entry.promptingEvent && (
                    <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Prompting event:</span> {entry.promptingEvent}</p>
                  )}
                  {entry.intensityOrRisk && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity/Risk:</span> {entry.intensityOrRisk}</p>
                  )}
                  {entry.skillfulAlternatives && (
                    <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Alternatives:</span> {entry.skillfulAlternatives}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-400 mt-2 italic">{entry.reflection}</p>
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
