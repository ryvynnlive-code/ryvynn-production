'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SENSATIONS_KEY = 'nxx-private-sensations-encrypted';

interface SensationEntry {
  id: string;
  date: string;
  sensation: string;
  location: string;
  intensity: number;
  associatedEmotion: string;
  whatHelped: string;
  reflection: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Body Sensations vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSensationsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SensationEntry[]>([]);
  const [form, setForm] = useState({
    sensation: '',
    location: '',
    intensity: 5,
    associatedEmotion: '',
    whatHelped: '',
    reflection: '',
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
        const stored = localStorage.getItem(SENSATIONS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        setMessage('Could not decrypt existing data. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: SensationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SENSATIONS_KEY, encrypted);
      setEntries(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addEntry() {
    if (!form.sensation.trim()) return;
    const entry: SensationEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      sensation: form.sensation.trim(),
      location: form.location.trim(),
      intensity: form.intensity,
      associatedEmotion: form.associatedEmotion.trim(),
      whatHelped: form.whatHelped.trim(),
      reflection: form.reflection.trim(),
    };
    const updated = [entry, ...entries].slice(0, 150);
    await saveEntries(updated);
    setForm({
      sensation: '',
      location: '',
      intensity: 5,
      associatedEmotion: '',
      whatHelped: '',
      reflection: '',
    });
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently remove this sensation entry from this device?')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-cyan mx-auto mb-4"></div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
              Body Sensations
            </h1>
            <p className="text-gray-400 mt-1">Private interoception & somatic awareness vault — device only</p>
          </div>
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-ryvynn-cyan/30 text-sm text-center">
            {message}
          </div>
        )}

        {/* Add form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Log a Sensation</h2>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Sensation *</label>
              <input
                type="text"
                value={form.sensation}
                onChange={(e) => setForm({ ...form, sensation: e.target.value })}
                placeholder="e.g. tightness, warmth, fluttering, heaviness"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Body location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="chest, stomach, shoulders, throat..."
                  className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Intensity (1-10)</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={form.intensity}
                  onChange={(e) => setForm({ ...form, intensity: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="text-center text-sm text-ryvynn-cyan">{form.intensity}</div>
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Associated emotion or thought</label>
              <input
                type="text"
                value={form.associatedEmotion}
                onChange={(e) => setForm({ ...form, associatedEmotion: e.target.value })}
                placeholder="anxiety, sadness, calm, 'I can't handle this'..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What helped or what I tried</label>
              <textarea
                value={form.whatHelped}
                onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
                rows={2}
                placeholder="breathing, movement, naming it, rest..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Reflection</label>
              <textarea
                value={form.reflection}
                onChange={(e) => setForm({ ...form, reflection: e.target.value })}
                rows={2}
                placeholder="What did I notice? How did it shift?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <button
              onClick={addEntry}
              disabled={saving || !form.sensation.trim()}
              className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 transition"
            >
              {saving ? 'Saving...' : 'Save Sensation Privately'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Sensation Log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Start noticing what your body is telling you.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-semibold text-lg text-ryvynn-cyan">{entry.sensation}</h3>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.location && <p className="text-sm text-gray-300"><span className="text-gray-500">Location:</span> {entry.location}</p>}
                  <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity:</span> {entry.intensity}/10</p>
                  {entry.associatedEmotion && <p className="text-sm text-gray-300"><span className="text-gray-500">Associated:</span> {entry.associatedEmotion}</p>}
                  {entry.whatHelped && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>}
                  {entry.reflection && <p className="text-sm text-gray-400 mt-1 italic">{entry.reflection}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 text-center text-xs text-gray-600">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </div>
      </div>
    </div>
  );
}
