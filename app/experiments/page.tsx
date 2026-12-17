'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EXPERIMENTS_KEY = 'nxx-private-experiments-encrypted';

interface ExperimentEntry {
  id: string;
  date: string;
  experimentTitle: string;
  hypothesisOrPrediction: string;
  planAndSteps: string;
  potentialBarriers: string;
  whatIActuallyDid: string;
  outcomeAndObservations: string;
  whatILearned: string;
  nextStep: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Behavioral Experiments vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateExperimentsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ExperimentEntry[]>([]);
  const [form, setForm] = useState({
    experimentTitle: '',
    hypothesisOrPrediction: '',
    planAndSteps: '',
    potentialBarriers: '',
    whatIActuallyDid: '',
    outcomeAndObservations: '',
    whatILearned: '',
    nextStep: '',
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
        const raw = localStorage.getItem(EXPERIMENTS_KEY);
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
      const newEntry: ExperimentEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(EXPERIMENTS_KEY, encrypted);
      setEntries(updated);
      setForm({
        experimentTitle: '',
        hypothesisOrPrediction: '',
        planAndSteps: '',
        potentialBarriers: '',
        whatIActuallyDid: '',
        outcomeAndObservations: '',
        whatILearned: '',
        nextStep: '',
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
      localStorage.setItem(EXPERIMENTS_KEY, encrypted);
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
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-white text-sm">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold">Behavioral Experiments Vault</h1>
          <div className="w-16" />
        </div>

        <PrivacyAssurance />

        <p className="text-sm text-gray-400 mb-6 text-center">
          Private CBT-inspired behavioral experiments: test predictions, gather real evidence, and update beliefs through action. Encrypted only on this device.
        </p>

        <form onSubmit={saveEntry} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Experiment title / goal</label>
            <input
              type="text"
              value={form.experimentTitle}
              onChange={(e) => setForm({ ...form, experimentTitle: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Hypothesis or prediction</label>
            <textarea
              value={form.hypothesisOrPrediction}
              onChange={(e) => setForm({ ...form, hypothesisOrPrediction: e.target.value })}
              placeholder="What do I expect will happen if I try this?"
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Plan and steps</label>
            <textarea
              value={form.planAndSteps}
              onChange={(e) => setForm({ ...form, planAndSteps: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Potential barriers</label>
            <input
              type="text"
              value={form.potentialBarriers}
              onChange={(e) => setForm({ ...form, potentialBarriers: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">What I actually did</label>
            <textarea
              value={form.whatIActuallyDid}
              onChange={(e) => setForm({ ...form, whatIActuallyDid: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Outcome and observations</label>
            <textarea
              value={form.outcomeAndObservations}
              onChange={(e) => setForm({ ...form, outcomeAndObservations: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">What I learned</label>
            <textarea
              value={form.whatILearned}
              onChange={(e) => setForm({ ...form, whatILearned: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Next step</label>
            <input
              type="text"
              value={form.nextStep}
              onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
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
            {saving ? 'Saving...' : 'Save Experiment Privately'}
          </button>
        </form>

        {message && (
          <p className="text-center text-sm text-gray-300 mb-4">{message}</p>
        )}

        <div className="space-y-4">
          {entries.length === 0 ? (
            <p className="text-center text-gray-500 text-sm">No experiments yet. Start one above.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-white">{entry.experimentTitle || 'Untitled experiment'}</h3>
                  <span className="text-xs text-gray-500">{entry.date}</span>
                </div>
                {entry.hypothesisOrPrediction && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Hypothesis:</span> {entry.hypothesisOrPrediction}</p>
                )}
                {entry.whatILearned && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Learned:</span> {entry.whatILearned}</p>
                )}
                {entry.outcomeAndObservations && (
                  <p className="text-sm text-gray-400 line-clamp-2">{entry.outcomeAndObservations}</p>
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
