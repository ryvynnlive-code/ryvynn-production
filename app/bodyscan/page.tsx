'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const BODYSCAN_KEY = 'nxx-private-bodyscan-encrypted';

interface BodyScanEntry {
  id: string;
  date: string;
  title: string;
  durationMinutes: string;
  bodyAreas: string;
  sensationsNoticed: string;
  intensity: string;
  associatedEmotions: string;
  whatShifted: string;
  insights: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Body Scan vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateBodyScanPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<BodyScanEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    durationMinutes: '',
    bodyAreas: '',
    sensationsNoticed: '',
    intensity: '',
    associatedEmotions: '',
    whatShifted: '',
    insights: '',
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
        const encrypted = localStorage.getItem(BODYSCAN_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load Body Scan entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: BodyScanEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(BODYSCAN_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sensationsNoticed.trim() && !form.bodyAreas.trim()) {
      setMessage('Please describe the body areas scanned or sensations noticed.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: BodyScanEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      durationMinutes: '',
      bodyAreas: '',
      sensationsNoticed: '',
      intensity: '',
      associatedEmotions: '',
      whatShifted: '',
      insights: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Practice logged privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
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
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Body Scan & Mindfulness of Body</h1>
          <p className="text-gray-400 text-sm">
            Private device-only log for body scan and interoceptive awareness practices. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., Full body scan, shoulders focus"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration (minutes)</label>
              <input
                type="text"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., 10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body areas scanned</label>
            <textarea
              value={form.bodyAreas}
              onChange={(e) => setForm({ ...form, bodyAreas: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="e.g., feet to head, jaw, chest, lower back..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Sensations noticed</label>
            <textarea
              value={form.sensationsNoticed}
              onChange={(e) => setForm({ ...form, sensationsNoticed: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Warmth, tension, tingling, numbness, pulsing, ease..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of sensations (1-10)</label>
              <input
                type="text"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., 6"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Associated emotions / thoughts</label>
              <input
                type="text"
                value={form.associatedEmotions}
                onChange={(e) => setForm({ ...form, associatedEmotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g., calm, anxiety, neutral curiosity"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What shifted or softened</label>
            <textarea
              value={form.whatShifted}
              onChange={(e) => setForm({ ...form, whatShifted: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Tension released in shoulders, breathing deepened..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Insights from the practice</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Noticed how stress shows up in the body..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="How did this practice serve you today?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan hover:bg-ryvynn-cyan/80 text-black font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Log practice privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your body scan practice log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Begin with a short session above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-medium">{entry.title || 'Body scan practice'}</h3>
                      {entry.durationMinutes && (
                        <span className="text-xs text-gray-500">{entry.durationMinutes} min</span>
                      )}
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="text-sm space-y-1 text-gray-300">
                    {entry.bodyAreas && <p><span className="text-gray-500">Areas:</span> {entry.bodyAreas}</p>}
                    {entry.sensationsNoticed && <p><span className="text-gray-500">Sensations:</span> {entry.sensationsNoticed}</p>}
                    {entry.intensity && <p><span className="text-gray-500">Intensity:</span> {entry.intensity}</p>}
                    {entry.associatedEmotions && <p><span className="text-gray-500">Emotions/thoughts:</span> {entry.associatedEmotions}</p>}
                    {entry.whatShifted && <p><span className="text-gray-500">Shifted:</span> {entry.whatShifted}</p>}
                    {entry.insights && <p><span className="text-gray-500">Insights:</span> {entry.insights}</p>}
                    {entry.reflection && <p><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                    {entry.notes && <p><span className="text-gray-500">Notes:</span> {entry.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
