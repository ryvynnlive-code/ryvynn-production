'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MOVEMENT_KEY = 'nxx-private-movement-encrypted';

interface MovementEntry {
  id: string;
  date: string;
  title: string;
  practiceType: string;
  duration: string;
  intensity: string;
  bodyBefore: string;
  bodyDuring: string;
  bodyAfter: string;
  emotionsBefore: string;
  emotionsAfter: string;
  whatNoticed: string;
  whatHelped: string;
  insights: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Embodied Practices & Movement vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMovementPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<MovementEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    practiceType: '',
    duration: '',
    intensity: '',
    bodyBefore: '',
    bodyDuring: '',
    bodyAfter: '',
    emotionsBefore: '',
    emotionsAfter: '',
    whatNoticed: '',
    whatHelped: '',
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
        const encrypted = localStorage.getItem(MOVEMENT_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load movement entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: MovementEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(MOVEMENT_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.practiceType.trim() && !form.whatNoticed.trim()) {
      setMessage('Please describe the practice or what you noticed.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: MovementEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      practiceType: '',
      duration: '',
      intensity: '',
      bodyBefore: '',
      bodyDuring: '',
      bodyAfter: '',
      emotionsBefore: '',
      emotionsAfter: '',
      whatNoticed: '',
      whatHelped: '',
      insights: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Practice note saved privately on this device.');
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
        <p className="text-gray-400">Loading private vault…</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Embodied Practices & Movement</h1>
          <p className="text-gray-400 text-sm">
            Private log of gentle movement, somatic practices, walking, stretching, or embodied work. Track what your body notices and how practices support regulation. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-200">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title / Practice name (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="e.g. Morning walk, Gentle yoga, Grounding stretch"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Practice type</label>
              <input
                type="text"
                value={form.practiceType}
                onChange={(e) => setForm({ ...form, practiceType: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Walking, yoga, dance, somatic, stretching..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="e.g. 10 min, 20 minutes"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity / effort (1-10)</label>
            <input
              type="text"
              value={form.intensity}
              onChange={(e) => setForm({ ...form, intensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="How demanding did it feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations before</label>
            <textarea
              value={form.bodyBefore}
              onChange={(e) => setForm({ ...form, bodyBefore: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Tension, energy, heaviness, numbness, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations during</label>
            <textarea
              value={form.bodyDuring}
              onChange={(e) => setForm({ ...form, bodyDuring: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What you noticed while moving"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations after</label>
            <textarea
              value={form.bodyAfter}
              onChange={(e) => setForm({ ...form, bodyAfter: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Changes, release, remaining sensations"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions before</label>
              <input
                type="text"
                value={form.emotionsBefore}
                onChange={(e) => setForm({ ...form, emotionsBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Anxious, flat, restless..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions after</label>
              <input
                type="text"
                value={form.emotionsAfter}
                onChange={(e) => setForm({ ...form, emotionsAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Calmer, grounded, clearer..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What you noticed</label>
            <textarea
              value={form.whatNoticed}
              onChange={(e) => setForm({ ...form, whatNoticed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Thoughts, shifts, resistance, ease"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Pace, environment, music, stopping points, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Insights or release</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Anything that shifted or became clearer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="How this practice serves you"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan text-black font-semibold py-2 rounded-lg hover:bg-ryvynn-cyan/90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Save Practice Note'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your movement practice notes stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/20 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || entry.practiceType || 'Practice note'}</p>
                    <p className="text-gray-500 text-xs">{entry.date}{entry.duration ? ` · ${entry.duration}` : ''}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.practiceType && <p className="mt-1"><span className="text-gray-400">Type:</span> {entry.practiceType}</p>}
                {entry.intensity && <p className="mt-1"><span className="text-gray-400">Intensity:</span> {entry.intensity}</p>}
                {entry.bodyBefore && <p className="mt-1"><span className="text-gray-400">Body before:</span> {entry.bodyBefore}</p>}
                {entry.bodyDuring && <p className="mt-1"><span className="text-gray-400">Body during:</span> {entry.bodyDuring}</p>}
                {entry.bodyAfter && <p className="mt-1"><span className="text-gray-400">Body after:</span> {entry.bodyAfter}</p>}
                {(entry.emotionsBefore || entry.emotionsAfter) && (
                  <p className="mt-1 text-gray-400">Emotions: {entry.emotionsBefore || '?'} → {entry.emotionsAfter || '?'}</p>
                )}
                {entry.whatNoticed && <p className="mt-1"><span className="text-gray-400">Noticed:</span> {entry.whatNoticed}</p>}
                {entry.whatHelped && <p className="mt-1"><span className="text-gray-400">Helped:</span> {entry.whatHelped}</p>}
                {entry.insights && <p className="mt-1"><span className="text-gray-400">Insights:</span> {entry.insights}</p>}
                {entry.reflection && <p className="mt-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1"><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
