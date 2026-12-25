'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CONNECTION_KEY = 'nxx-private-connection-encrypted';

interface ConnectionEntry {
  id: string;
  date: string;
  title: string;
  whoOrWhatConnected: string;
  whatMadeItConnecting: string;
  intensityOfBelonging: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheConnection: string;
  outcomeOrAfterEffect: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Connection & Belonging vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateConnectionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ConnectionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    whoOrWhatConnected: '',
    whatMadeItConnecting: '',
    intensityOfBelonging: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheConnection: '',
    outcomeOrAfterEffect: '',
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
        const raw = localStorage.getItem(CONNECTION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load connection entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: ConnectionEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(CONNECTION_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: ConnectionEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        whoOrWhatConnected: '',
        whatMadeItConnecting: '',
        intensityOfBelonging: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheConnection: '',
        outcomeOrAfterEffect: '',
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
        <p className="text-gray-400">Loading private sanctuary...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-ryvynn-purple hover:underline">
            ← Back to Sanctuary
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2">Moments of Connection & Belonging</h1>
        <p className="text-gray-400 mb-4">
          A private, device-only space to notice and honor moments when you felt seen, connected, or that you belonged.
          Nothing is sent to any server. Everything stays encrypted only on this device.
        </p>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-green-900/30 border border-green-800 text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A short name for this moment..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Who or what you connected with</label>
            <textarea
              value={form.whoOrWhatConnected}
              onChange={(e) => setForm({ ...form, whoOrWhatConnected: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Describe without names if preferred (e.g., a friend, a group, nature, a pet, a conversation)..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What made it feel connecting or like belonging</label>
            <textarea
              value={form.whatMadeItConnecting}
              onChange={(e) => setForm({ ...form, whatMadeItConnecting: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="The quality of presence, shared understanding, being accepted, mutual care..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of belonging or connection (1–10)</label>
            <input
              type="text"
              value={form.intensityOfBelonging}
              onChange={(e) => setForm({ ...form, intensityOfBelonging: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. 7/10"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Warmth in chest, relaxed shoulders, ease in breath..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Warmth, safety, joy, tenderness, ease..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the connection</label>
            <textarea
              value={form.whatSupportedTheConnection}
              onChange={(e) => setForm({ ...form, whatSupportedTheConnection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Honesty, shared activity, quiet presence, being yourself..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or after-effect</label>
            <textarea
              value={form.outcomeOrAfterEffect}
              onChange={(e) => setForm({ ...form, outcomeOrAfterEffect: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="How you felt afterward, any shift in mood or perspective..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note (optional)</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Acknowledgment of your capacity for connection..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What this moment teaches you about belonging and what supports it..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Connection Moment'}
          </button>
        </form>

        <div className="space-y-4 mt-10">
          <h2 className="text-xl font-semibold">Your Private Moments of Connection</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No connection moments logged yet. Everything stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Moment of Connection'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.whoOrWhatConnected && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Connected with:</span> {entry.whoOrWhatConnected}</p>
                )}
                {entry.whatMadeItConnecting && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">What made it connecting:</span> {entry.whatMadeItConnecting}</p>
                )}
                {entry.intensityOfBelonging && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity:</span> {entry.intensityOfBelonging}</p>
                )}
                {entry.outcomeOrAfterEffect && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">After-effect:</span> {entry.outcomeOrAfterEffect}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mt-2 italic">{entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
