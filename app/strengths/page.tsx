'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const STRENGTHS_KEY = 'nxx-private-strengths-encrypted';

interface StrengthEntry {
  id: string;
  date: string;
  strength: string;
  evidence: string;
  howToUse: string;
  reflection: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Strengths vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateStrengthsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<StrengthEntry[]>([]);
  const [form, setForm] = useState({
    strength: '',
    evidence: '',
    howToUse: '',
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
        const stored = localStorage.getItem(STRENGTHS_KEY);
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

  async function saveEntries(updated: StrengthEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(STRENGTHS_KEY, encrypted);
      setEntries(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addEntry() {
    if (!form.strength.trim()) return;
    const entry: StrengthEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      strength: form.strength.trim(),
      evidence: form.evidence.trim(),
      howToUse: form.howToUse.trim(),
      reflection: form.reflection.trim(),
    };
    const updated = [entry, ...entries].slice(0, 100);
    await saveEntries(updated);
    setForm({
      strength: '',
      evidence: '',
      howToUse: '',
      reflection: '',
    });
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently remove this strength entry from this device?')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Strengths Inventory Vault
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Private space to catalog personal strengths, evidence of them, and how to draw on them. Device-only encryption. Nothing is sent to any server.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 text-sm text-ryvynn-cyan text-center">{message}</div>
        )}

        {/* New entry form */}
        <div className="mt-8 bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold">Add a Strength</h2>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Strength</label>
            <input
              type="text"
              value={form.strength}
              onChange={e => setForm({ ...form, strength: e.target.value })}
              placeholder="e.g. Perseverance, Kindness, Problem-solving"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Evidence / Examples</label>
            <textarea
              value={form.evidence}
              onChange={e => setForm({ ...form, evidence: e.target.value })}
              placeholder="Times you demonstrated this strength"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">How I Can Use This</label>
            <textarea
              value={form.howToUse}
              onChange={e => setForm({ ...form, howToUse: e.target.value })}
              placeholder="Ways to draw on this strength when needed"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-1">Reflection (optional)</label>
            <textarea
              value={form.reflection}
              onChange={e => setForm({ ...form, reflection: e.target.value })}
              placeholder="Any additional notes"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
            />
          </div>

          <button
            onClick={addEntry}
            disabled={saving || !form.strength.trim()}
            className="w-full bg-ryvynn-cyan text-black font-medium py-2 rounded-lg hover:opacity-90 disabled:opacity-50 text-sm"
          >
            {saving ? 'Saving…' : 'Save Strength Privately'}
          </button>
        </div>

        {/* Entries list */}
        <div className="mt-8 space-y-4">
          <h2 className="font-semibold text-lg">Your Strengths ({entries.length})</h2>
          {entries.length === 0 && (
            <p className="text-gray-500 text-sm">No strengths recorded yet. Add one above.</p>
          )}
          {entries.map(entry => (
            <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium text-ryvynn-cyan">{entry.strength}</h3>
                  <p className="text-xs text-gray-500">{entry.date}</p>
                </div>
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
              {entry.evidence && (
                <div>
                  <p className="text-xs text-gray-400">Evidence</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.evidence}</p>
                </div>
              )}
              {entry.howToUse && (
                <div>
                  <p className="text-xs text-gray-400">How to Use</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.howToUse}</p>
                </div>
              )}
              {entry.reflection && (
                <div>
                  <p className="text-xs text-gray-400">Reflection</p>
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">{entry.reflection}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
