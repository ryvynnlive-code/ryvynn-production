'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CAPACITY_KEY = 'nxx-private-capacity-encrypted';

interface CapacityEntry {
  id: string;
  date: string;
  energyLevel: number;
  capacityNotes: string;
  whatDrained: string;
  whatFilledOrRestored: string;
  pacingStrategies: string;
  bodySignals: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Capacity & Energy vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCapacityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CapacityEntry[]>([]);
  const [form, setForm] = useState({
    energyLevel: 5,
    capacityNotes: '',
    whatDrained: '',
    whatFilledOrRestored: '',
    pacingStrategies: '',
    bodySignals: '',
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
        const stored = localStorage.getItem(CAPACITY_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load capacity entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: CapacityEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(CAPACITY_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    const newEntry: CapacityEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      energyLevel: 5,
      capacityNotes: '',
      whatDrained: '',
      whatFilledOrRestored: '',
      pacingStrategies: '',
      bodySignals: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Capacity & Energy</h1>
          <p className="text-gray-400 text-sm">
            Private space to notice energy levels, what drains or restores capacity, body signals, and pacing strategies. Stored only on this device with client-side encryption. Useful for trauma recovery, depression, chronic stress, and sustainable living.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Energy level (1–10)</label>
            <input
              type="range"
              min="1"
              max="10"
              value={form.energyLevel}
              onChange={(e) => setForm({ ...form, energyLevel: parseInt(e.target.value, 10) })}
              className="w-full accent-ryvynn-purple"
            />
            <p className="text-sm text-gray-300 mt-1">Current: {form.energyLevel}/10</p>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Capacity notes</label>
            <textarea
              value={form.capacityNotes}
              onChange={(e) => setForm({ ...form, capacityNotes: e.target.value })}
              placeholder="How does your overall capacity feel today? (e.g., limited, steady, expansive)"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What drained energy or capacity</label>
            <textarea
              value={form.whatDrained}
              onChange={(e) => setForm({ ...form, whatDrained: e.target.value })}
              placeholder="Activities, people, thoughts, or conditions that reduced capacity."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What filled or restored</label>
            <textarea
              value={form.whatFilledOrRestored}
              onChange={(e) => setForm({ ...form, whatFilledOrRestored: e.target.value })}
              placeholder="Rest, connection, movement, nature, boundaries, or other restoratives."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Pacing strategies</label>
            <textarea
              value={form.pacingStrategies}
              onChange={(e) => setForm({ ...form, pacingStrategies: e.target.value })}
              placeholder="What helped you work within capacity today, or plans for tomorrow."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body signals noticed</label>
            <textarea
              value={form.bodySignals}
              onChange={(e) => setForm({ ...form, bodySignals: e.target.value })}
              placeholder="Tension, fatigue, ease, hunger, restlessness, or other somatic cues."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="Any insight about patterns, needs, or self-compassion around energy."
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
          <h2 className="text-xl font-semibold">Private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first capacity note will appear here.</p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="relative bg-gray-900/20 border border-gray-800 rounded-lg p-4"
              >
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-xs"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <h3 className="font-medium text-white mb-3">Energy: {entry.energyLevel}/10</h3>
                {entry.capacityNotes && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Capacity:</span> {entry.capacityNotes}</p>
                )}
                {entry.whatDrained && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Drained by:</span> {entry.whatDrained}</p>
                )}
                {entry.whatFilledOrRestored && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Restored by:</span> {entry.whatFilledOrRestored}</p>
                )}
                {entry.pacingStrategies && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Pacing:</span> {entry.pacingStrategies}</p>
                )}
                {entry.bodySignals && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Body signals:</span> {entry.bodySignals}</p>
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
