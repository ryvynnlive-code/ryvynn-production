'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const TOLERANCE_KEY = 'nxx-private-tolerance-encrypted';

interface ToleranceEntry {
  id: string;
  date: string;
  zone: string;
  intensity: string;
  contextOrTrigger: string;
  bodySignals: string;
  emotionsPresent: string;
  whatHelpedReturn: string;
  resourcesUsed: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Window of Tolerance vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateTolerancePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ToleranceEntry[]>([]);
  const [form, setForm] = useState({
    zone: '',
    intensity: '',
    contextOrTrigger: '',
    bodySignals: '',
    emotionsPresent: '',
    whatHelpedReturn: '',
    resourcesUsed: '',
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
        const stored = localStorage.getItem(TOLERANCE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load tolerance entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: ToleranceEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(TOLERANCE_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.zone.trim() && !form.contextOrTrigger.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: ToleranceEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      zone: '',
      intensity: '',
      contextOrTrigger: '',
      bodySignals: '',
      emotionsPresent: '',
      whatHelpedReturn: '',
      resourcesUsed: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Window of Tolerance</h1>
          <p className="text-gray-400 text-sm">
            Private space to track nervous system states: notice when you are inside, above, or below your window of tolerance; record body signals, triggers, and what helps return to a regulated zone. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Zone / State</label>
            <select
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            >
              <option value="">Select zone...</option>
              <option value="hyperarousal">Hyperarousal (above window)</option>
              <option value="window">Inside window of tolerance</option>
              <option value="hypoarousal">Hypoarousal (below window)</option>
              <option value="mixed">Mixed / oscillating</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
            <input
              type="number"
              min="1"
              max="10"
              value={form.intensity}
              onChange={(e) => setForm({ ...form, intensity: e.target.value })}
              placeholder="How far outside or how settled"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context or trigger</label>
            <textarea
              value={form.contextOrTrigger}
              onChange={(e) => setForm({ ...form, contextOrTrigger: e.target.value })}
              placeholder="What was happening when you noticed the shift?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body signals</label>
            <textarea
              value={form.bodySignals}
              onChange={(e) => setForm({ ...form, bodySignals: e.target.value })}
              placeholder="Heart rate, breathing, tension, numbness, energy level, etc."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              placeholder="Fear, anger, shutdown, calm, overwhelm, etc."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped return or expand the window</label>
            <textarea
              value={form.whatHelpedReturn}
              onChange={(e) => setForm({ ...form, whatHelpedReturn: e.target.value })}
              placeholder="Breathing, movement, grounding, connection, rest, etc."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Resources used</label>
            <textarea
              value={form.resourcesUsed}
              onChange={(e) => setForm({ ...form, resourcesUsed: e.target.value })}
              placeholder="Tools, people, places, or practices that supported regulation."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What did you notice about your capacity or patterns?"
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
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        {message && (
          <p className="text-center text-sm text-green-400 mb-6">{message}</p>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your window observations stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-gray-400">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.zone && <p><strong className="text-gray-300">Zone:</strong> {entry.zone}</p>}
                {entry.intensity && <p><strong className="text-gray-300">Intensity:</strong> {entry.intensity}</p>}
                {entry.contextOrTrigger && <p className="mt-1"><strong className="text-gray-300">Context:</strong> {entry.contextOrTrigger}</p>}
                {entry.bodySignals && <p className="mt-1"><strong className="text-gray-300">Body:</strong> {entry.bodySignals}</p>}
                {entry.emotionsPresent && <p className="mt-1"><strong className="text-gray-300">Emotions:</strong> {entry.emotionsPresent}</p>}
                {entry.whatHelpedReturn && <p className="mt-1"><strong className="text-gray-300">Helped:</strong> {entry.whatHelpedReturn}</p>}
                {entry.resourcesUsed && <p className="mt-1"><strong className="text-gray-300">Resources:</strong> {entry.resourcesUsed}</p>}
                {entry.reflection && <p className="mt-1"><strong className="text-gray-300">Reflection:</strong> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1 text-gray-400">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
