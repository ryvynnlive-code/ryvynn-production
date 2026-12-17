'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MODES_KEY = 'nxx-private-schema-modes-encrypted';

interface ModeEntry {
  id: string;
  date: string;
  modeNameOrType: string;
  triggerOrSituation: string;
  bodySensations: string;
  thoughtsAndBeliefs: string;
  emotionsPresent: string;
  behaviorOrUrge: string;
  intensity: string;
  whatHelpedShift: string;
  healthyAdultResponse: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Schema Modes vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSchemaModesPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ModeEntry[]>([]);
  const [form, setForm] = useState({
    modeNameOrType: '',
    triggerOrSituation: '',
    bodySensations: '',
    thoughtsAndBeliefs: '',
    emotionsPresent: '',
    behaviorOrUrge: '',
    intensity: '',
    whatHelpedShift: '',
    healthyAdultResponse: '',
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
        const raw = localStorage.getItem(MODES_KEY);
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
      const newEntry: ModeEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(MODES_KEY, encrypted);
      setEntries(updated);
      setForm({
        modeNameOrType: '',
        triggerOrSituation: '',
        bodySensations: '',
        thoughtsAndBeliefs: '',
        emotionsPresent: '',
        behaviorOrUrge: '',
        intensity: '',
        whatHelpedShift: '',
        healthyAdultResponse: '',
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
      localStorage.setItem(MODES_KEY, encrypted);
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
          <h1 className="text-3xl font-bold mt-2">Schema Modes Vault</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only tracking of schema modes, triggers, and healthy adult responses. All data encrypted locally.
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
            <label className="block text-sm font-medium mb-1">Mode Name or Type</label>
            <input
              type="text"
              value={form.modeNameOrType}
              onChange={(e) => setForm({ ...form, modeNameOrType: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="e.g., Vulnerable Child, Angry Protector, Detached Protector, Healthy Adult"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Trigger or Situation</label>
            <textarea
              value={form.triggerOrSituation}
              onChange={(e) => setForm({ ...form, triggerOrSituation: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="What activated this mode?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Body Sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Thoughts and Beliefs</label>
            <textarea
              value={form.thoughtsAndBeliefs}
              onChange={(e) => setForm({ ...form, thoughtsAndBeliefs: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Emotions Present</label>
            <input
              type="text"
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Behavior or Urge</label>
            <textarea
              value={form.behaviorOrUrge}
              onChange={(e) => setForm({ ...form, behaviorOrUrge: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Intensity (1-10)</label>
            <input
              type="text"
              value={form.intensity}
              onChange={(e) => setForm({ ...form, intensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="1-10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">What Helped Shift or Soften</label>
            <textarea
              value={form.whatHelpedShift}
              onChange={(e) => setForm({ ...form, whatHelpedShift: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Healthy Adult Response</label>
            <textarea
              value={form.healthyAdultResponse}
              onChange={(e) => setForm({ ...form, healthyAdultResponse: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="What would your Healthy Adult say or do?"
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
            {saving ? 'Saving...' : 'Save Mode Entry Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Mode Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Your first mode observation will appear here.</p>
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
                  {entry.modeNameOrType && (
                    <p className="font-medium">{entry.modeNameOrType}</p>
                  )}
                  {entry.triggerOrSituation && (
                    <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Trigger:</span> {entry.triggerOrSituation}</p>
                  )}
                  {entry.intensity && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity:</span> {entry.intensity}</p>
                  )}
                  {entry.healthyAdultResponse && (
                    <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Healthy Adult:</span> {entry.healthyAdultResponse}</p>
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
