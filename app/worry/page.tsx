'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const WORRY_KEY = 'nxx-private-worry-encrypted';

interface WorryEntry {
  id: string;
  date: string;
  worry: string;
  intensity: string;
  category: string;
  isActionable: string;
  scheduledTime: string;
  containmentTechnique: string;
  whatHelped: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Worry Containment vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateWorryPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<WorryEntry[]>([]);
  const [form, setForm] = useState({
    worry: '',
    intensity: '',
    category: '',
    isActionable: '',
    scheduledTime: '',
    containmentTechnique: '',
    whatHelped: '',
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
        const stored = localStorage.getItem(WORRY_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load worry entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: WorryEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(WORRY_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.worry.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: WorryEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      worry: '',
      intensity: '',
      category: '',
      isActionable: '',
      scheduledTime: '',
      containmentTechnique: '',
      whatHelped: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Worry Containment & Scheduled Worry</h1>
          <p className="text-gray-400 text-sm">
            A private space to park worries, assess whether they need action, schedule a dedicated time to address them, and practice containment techniques. Everything stays encrypted on this device only.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/40 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Worry or concern</label>
            <textarea
              value={form.worry}
              onChange={(e) => setForm({ ...form, worry: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What is on your mind?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity (1-10)</label>
            <input
              type="text"
              value={form.intensity}
              onChange={(e) => setForm({ ...form, intensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How strong is this worry right now?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Category (optional)</label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Work, health, relationships, future..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Is this actionable?</label>
            <input
              type="text"
              value={form.isActionable}
              onChange={(e) => setForm({ ...form, isActionable: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Yes / No / Partially — what small step if any?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Scheduled worry time (optional)</label>
            <input
              type="text"
              value={form.scheduledTime}
              onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. 7pm tonight for 15 minutes"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Containment technique used</label>
            <textarea
              value={form.containmentTechnique}
              onChange={(e) => setForm({ ...form, containmentTechnique: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Wrote it down and closed the notebook, breathing, imagery..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped contain it</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What reduced the intensity or allowed you to set it aside?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any insight after parking or reviewing this worry..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Anything else you want to keep..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving privately...' : 'Save Worry Entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. This space is yours alone.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-xs"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date} {entry.intensity && `· Intensity: ${entry.intensity}`}</p>
                {entry.worry && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Worry:</span> {entry.worry}</p>
                )}
                {entry.category && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Category:</span> {entry.category}</p>
                )}
                {entry.isActionable && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Actionable:</span> {entry.isActionable}</p>
                )}
                {entry.scheduledTime && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Scheduled:</span> {entry.scheduledTime}</p>
                )}
                {entry.containmentTechnique && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Technique:</span> {entry.containmentTechnique}</p>
                )}
                {entry.whatHelped && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                )}
                {entry.notes && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
