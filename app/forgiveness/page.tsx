'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const FORGIVENESS_KEY = 'nxx-private-forgiveness-encrypted';

interface ForgivenessEntry {
  id: string;
  date: string;
  target: 'self' | 'other' | 'situation';
  whatToForgive: string;
  emotionsFelt: string;
  impactOnMe: string;
  stepsTowardRelease: string;
  whatImReleasing: string;
  reflection: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Forgiveness & Release vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateForgivenessPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ForgivenessEntry[]>([]);
  const [form, setForm] = useState({
    target: 'self' as 'self' | 'other' | 'situation',
    whatToForgive: '',
    emotionsFelt: '',
    impactOnMe: '',
    stepsTowardRelease: '',
    whatImReleasing: '',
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
        const stored = localStorage.getItem(FORGIVENESS_KEY);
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

  async function saveEntries(updated: ForgivenessEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(FORGIVENESS_KEY, encrypted);
      setEntries(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addEntry() {
    if (!form.whatToForgive.trim()) return;
    const entry: ForgivenessEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      target: form.target,
      whatToForgive: form.whatToForgive.trim(),
      emotionsFelt: form.emotionsFelt.trim(),
      impactOnMe: form.impactOnMe.trim(),
      stepsTowardRelease: form.stepsTowardRelease.trim(),
      whatImReleasing: form.whatImReleasing.trim(),
      reflection: form.reflection.trim(),
    };
    const updated = [entry, ...entries].slice(0, 150);
    await saveEntries(updated);
    setForm({
      target: 'self',
      whatToForgive: '',
      emotionsFelt: '',
      impactOnMe: '',
      stepsTowardRelease: '',
      whatImReleasing: '',
      reflection: '',
    });
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently remove this forgiveness entry from this device?')) return;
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
              Forgiveness & Release
            </h1>
            <p className="text-gray-400 mt-1">Private space for self-forgiveness, releasing resentment, and letting go — device only</p>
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
          <h2 className="text-xl font-semibold mb-4">Add a Forgiveness Entry</h2>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Target *</label>
              <select
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value as 'self' | 'other' | 'situation' })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              >
                <option value="self">Self</option>
                <option value="other">Another person</option>
                <option value="situation">A situation or circumstance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What am I working to forgive or release? *</label>
              <textarea
                value={form.whatToForgive}
                onChange={(e) => setForm({ ...form, whatToForgive: e.target.value })}
                rows={3}
                placeholder="Describe the action, words, event, or pattern..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions I feel about this</label>
              <input
                type="text"
                value={form.emotionsFelt}
                onChange={(e) => setForm({ ...form, emotionsFelt: e.target.value })}
                placeholder="shame, anger, sadness, guilt, resentment..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Impact this has had on me</label>
              <textarea
                value={form.impactOnMe}
                onChange={(e) => setForm({ ...form, impactOnMe: e.target.value })}
                rows={2}
                placeholder="How has holding this affected my life, relationships, or well-being?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Steps I am taking toward release</label>
              <textarea
                value={form.stepsTowardRelease}
                onChange={(e) => setForm({ ...form, stepsTowardRelease: e.target.value })}
                rows={2}
                placeholder="journaling, conversation, therapy skill, ritual of letting go, self-compassion practice..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">What I am choosing to release</label>
              <textarea
                value={form.whatImReleasing}
                onChange={(e) => setForm({ ...form, whatImReleasing: e.target.value })}
                rows={2}
                placeholder="the need for things to have been different, the weight of resentment, self-blame..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Reflection</label>
              <textarea
                value={form.reflection}
                onChange={(e) => setForm({ ...form, reflection: e.target.value })}
                rows={2}
                placeholder="What does progress feel like here? Any insight or shift?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <button
              onClick={addEntry}
              disabled={saving || !form.whatToForgive.trim()}
              className="mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
            >
              {saving ? 'Saving...' : 'Save Forgiveness Entry Privately'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Forgiveness Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Begin your private practice of release one entry at a time.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-semibold text-lg text-ryvynn-cyan capitalize">{entry.target}</h3>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-sm text-gray-300"><span className="text-gray-500">What:</span> {entry.whatToForgive}</p>
                  {entry.emotionsFelt && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsFelt}</p>}
                  {entry.impactOnMe && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Impact:</span> {entry.impactOnMe}</p>}
                  {entry.stepsTowardRelease && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Steps:</span> {entry.stepsTowardRelease}</p>}
                  {entry.whatImReleasing && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Releasing:</span> {entry.whatImReleasing}</p>}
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
