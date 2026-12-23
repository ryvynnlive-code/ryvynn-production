'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const DIALECTICAL_KEY = 'nxx-private-dialectical-encrypted';

interface DialecticalEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  polarThoughtA: string;
  polarThoughtB: string;
  bothAndSynthesis: string;
  intensityOfRigidityBefore: string;
  intensityOfRigidityAfter: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelpedHoldBoth: string;
  valuesServed: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Dialectical Thinking & Both/And Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateDialecticalPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<DialecticalEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    polarThoughtA: '',
    polarThoughtB: '',
    bothAndSynthesis: '',
    intensityOfRigidityBefore: '',
    intensityOfRigidityAfter: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelpedHoldBoth: '',
    valuesServed: '',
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
        const raw = localStorage.getItem(DIALECTICAL_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load dialectical entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: DialecticalEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(DIALECTICAL_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: DialecticalEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrTrigger: '',
        polarThoughtA: '',
        polarThoughtB: '',
        bothAndSynthesis: '',
        intensityOfRigidityBefore: '',
        intensityOfRigidityAfter: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelpedHoldBoth: '',
        valuesServed: '',
        selfCompassionNote: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Dialectical Thinking & Both/And Practice</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to notice polarities, hold opposing truths together, practice both/and synthesis, and reduce black-and-white rigidity with compassion.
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
              placeholder="A short name for this dialectical practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What brought up the polarity or either/or thinking?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Polar thought or truth A</label>
            <textarea
              value={form.polarThoughtA}
              onChange={(e) => setForm({ ...form, polarThoughtA: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="One side of the polarity (e.g., I need rest)"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Polar thought or truth B</label>
            <textarea
              value={form.polarThoughtB}
              onChange={(e) => setForm({ ...form, polarThoughtB: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The other side (e.g., I also need to keep going)"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Both/And synthesis</label>
            <textarea
              value={form.bothAndSynthesis}
              onChange={(e) => setForm({ ...form, bothAndSynthesis: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How both can be true at the same time. What is the larger truth that holds them?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Rigidity intensity before (1–10)</label>
              <input
                type="text"
                value={form.intensityOfRigidityBefore}
                onChange={(e) => setForm({ ...form, intensityOfRigidityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Rigidity intensity after (1–10)</label>
              <input
                type="text"
                value={form.intensityOfRigidityAfter}
                onChange={(e) => setForm({ ...form, intensityOfRigidityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you noticed in your body while holding both"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Emotions that arose with the polarity or the synthesis"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped hold both</label>
            <textarea
              value={form.whatHelpedHoldBoth}
              onChange={(e) => setForm({ ...form, whatHelpedHoldBoth: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Breath, self-talk, values, time, support, writing..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Values served by the synthesis</label>
            <textarea
              value={form.valuesServed}
              onChange={(e) => setForm({ ...form, valuesServed: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Which values become more possible when both are held?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about practicing this"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you learned or what shifted"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to keep private"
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

        <div>
          <h2 className="text-xl font-semibold mb-4">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first both/and practice will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Dialectical practice'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.situationOrTrigger && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Situation:</span> {entry.situationOrTrigger}</p>
                  )}
                  {entry.bothAndSynthesis && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Both/And:</span> {entry.bothAndSynthesis}</p>
                  )}
                  {(entry.intensityOfRigidityBefore || entry.intensityOfRigidityAfter) && (
                    <p className="text-sm text-gray-300">
                      <span className="text-gray-500">Rigidity:</span> {entry.intensityOfRigidityBefore || '—'} → {entry.intensityOfRigidityAfter || '—'}
                    </p>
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
