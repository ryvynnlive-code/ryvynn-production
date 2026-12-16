'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const HOPE_KEY = 'nxx-private-hope-encrypted';

interface HopeEntry {
  id: string;
  date: string;
  challengeOrSituation: string;
  whatFeltDifficult: string;
  evidenceOfPastResilience: string;
  sourcesOfHopeOrStrength: string;
  smallNextStep: string;
  futureSelfVision: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Hope & Resilience vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateHopePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<HopeEntry[]>([]);
  const [form, setForm] = useState({
    challengeOrSituation: '',
    whatFeltDifficult: '',
    evidenceOfPastResilience: '',
    sourcesOfHopeOrStrength: '',
    smallNextStep: '',
    futureSelfVision: '',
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
        const stored = localStorage.getItem(HOPE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load hope entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: HopeEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(HOPE_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.challengeOrSituation.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: HopeEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      challengeOrSituation: '',
      whatFeltDifficult: '',
      evidenceOfPastResilience: '',
      sourcesOfHopeOrStrength: '',
      smallNextStep: '',
      futureSelfVision: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Hope & Resilience</h1>
          <p className="text-gray-400 text-sm">
            Private space to document challenges, evidence of your resilience, sources of hope, and steps toward a preferred future. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenge or situation</label>
            <input
              type="text"
              value={form.challengeOrSituation}
              onChange={(e) => setForm({ ...form, challengeOrSituation: e.target.value })}
              placeholder="What are you facing or reflecting on?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What felt difficult</label>
            <textarea
              value={form.whatFeltDifficult}
              onChange={(e) => setForm({ ...form, whatFeltDifficult: e.target.value })}
              placeholder="The hard parts, doubts, or weight of this."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence of past resilience</label>
            <textarea
              value={form.evidenceOfPastResilience}
              onChange={(e) => setForm({ ...form, evidenceOfPastResilience: e.target.value })}
              placeholder="Times you have gotten through hard things before. Strengths you used."
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Sources of hope or strength now</label>
            <textarea
              value={form.sourcesOfHopeOrStrength}
              onChange={(e) => setForm({ ...form, sourcesOfHopeOrStrength: e.target.value })}
              placeholder="People, practices, values, small lights, or inner resources available to you."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Small next step</label>
            <textarea
              value={form.smallNextStep}
              onChange={(e) => setForm({ ...form, smallNextStep: e.target.value })}
              placeholder="One gentle, doable action you could take."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Future self vision</label>
            <textarea
              value={form.futureSelfVision}
              onChange={(e) => setForm({ ...form, futureSelfVision: e.target.value })}
              placeholder="How you would like to feel or who you are becoming through this."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="Any insights or shifts as you write this."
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
                <h3 className="font-medium text-white mb-3">{entry.challengeOrSituation}</h3>
                {entry.whatFeltDifficult && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Difficult:</span> {entry.whatFeltDifficult}</p>
                )}
                {entry.evidenceOfPastResilience && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Past resilience:</span> {entry.evidenceOfPastResilience}</p>
                )}
                {entry.sourcesOfHopeOrStrength && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Hope & strength:</span> {entry.sourcesOfHopeOrStrength}</p>
                )}
                {entry.smallNextStep && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Next step:</span> {entry.smallNextStep}</p>
                )}
                {entry.futureSelfVision && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Future self:</span> {entry.futureSelfVision}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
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
