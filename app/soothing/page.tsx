'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SOOTHING_KEY = 'nxx-private-self-soothing-encrypted';

interface SoothingEntry {
  id: string;
  date: string;
  title: string;
  sense: string;
  itemOrActivity: string;
  description: string;
  whenToUse: string;
  intensityHelped: string;
  notes: string;
  reflection: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Soothing Kit vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfSoothingPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SoothingEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    sense: 'touch',
    itemOrActivity: '',
    description: '',
    whenToUse: '',
    intensityHelped: '',
    notes: '',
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
        const encrypted = localStorage.getItem(SOOTHING_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load self-soothing entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: SoothingEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(SOOTHING_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.itemOrActivity.trim()) {
      setMessage('Please describe the item or activity.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: SoothingEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      sense: 'touch',
      itemOrActivity: '',
      description: '',
      whenToUse: '',
      intensityHelped: '',
      notes: '',
      reflection: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Soothing & Five Senses Kit</h1>
          <p className="text-gray-400 text-sm">
            Private device-only inventory of personal self-soothing practices across the five senses. Everything stays encrypted on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Short name for this practice"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Primary sense</label>
            <select
              value={form.sense}
              onChange={(e) => setForm({ ...form, sense: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            >
              <option value="touch">Touch / tactile</option>
              <option value="sight">Sight / visual</option>
              <option value="sound">Sound / auditory</option>
              <option value="smell">Smell / olfactory</option>
              <option value="taste">Taste / gustatory</option>
              <option value="multiple">Multiple / combination</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Item or activity</label>
            <input
              type="text"
              value={form.itemOrActivity}
              onChange={(e) => setForm({ ...form, itemOrActivity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g., soft blanket, favorite playlist, lavender oil, warm tea"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description / how to use</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Steps or sensory details that make this soothing."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">When to use</label>
            <textarea
              value={form.whenToUse}
              onChange={(e) => setForm({ ...form, whenToUse: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Situations, emotions, or times this helps most."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">How much it helps (optional, 1-10)</label>
            <input
              type="text"
              value={form.intensityHelped}
              onChange={(e) => setForm({ ...form, intensityHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Typical intensity reduction or comfort level"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional details, location, or reminders."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What you notice about yourself when using this."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/80 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save to private kit'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your self-soothing inventory ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Add your first personal practice above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-medium">{entry.title || entry.itemOrActivity}</h3>
                      <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-300 capitalize">{entry.sense}</span>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="text-sm space-y-1 text-gray-300">
                    <p><span className="text-gray-500">Item/activity:</span> {entry.itemOrActivity}</p>
                    {entry.description && <p><span className="text-gray-500">Description:</span> {entry.description}</p>}
                    {entry.whenToUse && <p><span className="text-gray-500">When to use:</span> {entry.whenToUse}</p>}
                    {entry.intensityHelped && <p><span className="text-gray-500">Helps:</span> {entry.intensityHelped}</p>}
                    {entry.notes && <p><span className="text-gray-500">Notes:</span> {entry.notes}</p>}
                    {entry.reflection && <p><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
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
