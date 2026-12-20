'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const AWE_KEY = 'nxx-private-awe-encrypted';

interface AweEntry {
  id: string;
  date: string;
  title: string;
  experience: string;
  sensoryDetails: string;
  bodySensations: string;
  emotions: string;
  intensity: string;
  whatShifted: string;
  meaningOrConnection: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Awe & Wonder vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAwePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AweEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    experience: '',
    sensoryDetails: '',
    bodySensations: '',
    emotions: '',
    intensity: '',
    whatShifted: '',
    meaningOrConnection: '',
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
        setLoading(false);
        return;
      }
      try {
        const encrypted = localStorage.getItem(AWE_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load awe entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: AweEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(AWE_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.experience.trim()) {
      setMessage('Please add at least a title or the experience of awe.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: AweEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      experience: '',
      sensoryDetails: '',
      bodySensations: '',
      emotions: '',
      intensity: '',
      whatShifted: '',
      meaningOrConnection: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Awe entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this awe entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Awe & Wonder vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
              ← Dashboard
            </Link>
            <h1 className="text-3xl font-light mt-2">Awe & Wonder Vault</h1>
            <p className="text-gray-400 text-sm mt-1">
              Private device-only space to notice and savor moments of awe, wonder, and vastness. Nothing is sent to any server.
            </p>
          </div>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-10">
          <h2 className="text-lg font-medium mb-4">New Awe Entry</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title or moment</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A brief name for this experience of awe"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">The experience</label>
            <textarea
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What happened? Where were you? What did you encounter?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Sensory details</label>
            <textarea
              value={form.sensoryDetails}
              onChange={(e) => setForm({ ...form, sensoryDetails: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you saw, heard, felt, smelled, or sensed..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
              <input
                type="text"
                value={form.bodySensations}
                onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Goosebumps, expanded chest, stillness..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
              <input
                type="text"
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Wonder, humility, connection, peace..."
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity of the experience (1–10)</label>
            <input
              type="text"
              value={form.intensity}
              onChange={(e) => setForm({ ...form, intensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong was the sense of awe?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What shifted or opened</label>
            <textarea
              value={form.whatShifted}
              onChange={(e) => setForm({ ...form, whatShifted: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Perspective, sense of self, feeling of connection..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Meaning, connection, or vastness noticed</label>
            <textarea
              value={form.meaningOrConnection}
              onChange={(e) => setForm({ ...form, meaningOrConnection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <input
              type="text"
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind word to yourself about this moment"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          {message && <p className="text-ryvynn-cyan text-sm mb-4">{message}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan text-black font-medium py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Save Awe Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-light mb-4">Recent Awe Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Moments of wonder are welcome here.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-medium">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.experience && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Experience:</span> {entry.experience}</p>}
                  {entry.sensoryDetails && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Senses:</span> {entry.sensoryDetails}</p>}
                  {entry.emotions && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotions}</p>}
                  {entry.intensity && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Intensity:</span> {entry.intensity}</p>}
                  {entry.whatShifted && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Shifted:</span> {entry.whatShifted}</p>}
                  {entry.meaningOrConnection && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Meaning:</span> {entry.meaningOrConnection}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-3"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete from this device
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
