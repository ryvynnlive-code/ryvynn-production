'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CREATIVITY_KEY = 'nxx-private-creativity-encrypted';

interface CreativityEntry {
  id: string;
  date: string;
  title: string;
  mediumOrActivity: string;
  processDescription: string;
  whatEmerged: string;
  emotionsDuringAfter: string;
  bodySensations: string;
  insightsOrMeaning: string;
  howItHelped: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Creativity & Expression vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCreativityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CreativityEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    mediumOrActivity: '',
    processDescription: '',
    whatEmerged: '',
    emotionsDuringAfter: '',
    bodySensations: '',
    insightsOrMeaning: '',
    howItHelped: '',
    selfCompassionNote: '',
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
        const encrypted = localStorage.getItem(CREATIVITY_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load creativity entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: CreativityEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(CREATIVITY_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.mediumOrActivity.trim()) {
      setMessage('Please add at least a title or the medium/activity.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: CreativityEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      mediumOrActivity: '',
      processDescription: '',
      whatEmerged: '',
      emotionsDuringAfter: '',
      bodySensations: '',
      insightsOrMeaning: '',
      howItHelped: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Creativity entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this creativity entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Creativity & Expression vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-2xl font-bold mt-2">Creativity & Self-Expression</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to notice, process, and honor creative acts and self-expression.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-medium mb-4">New Creativity Entry</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this creative moment"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Medium or activity</label>
            <input
              type="text"
              value={form.mediumOrActivity}
              onChange={(e) => setForm({ ...form, mediumOrActivity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Drawing, writing, music, movement, cooking, building, free play..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Process description</label>
            <textarea
              value={form.processDescription}
              onChange={(e) => setForm({ ...form, processDescription: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you did, how it unfolded, any resistance or flow..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What emerged</label>
            <textarea
              value={form.whatEmerged}
              onChange={(e) => setForm({ ...form, whatEmerged: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The product, feeling, image, sound, or discovery that arose"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions during / after</label>
            <input
              type="text"
              value={form.emotionsDuringAfter}
              onChange={(e) => setForm({ ...form, emotionsDuringAfter: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Joy, frustration, peace, surprise, release..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tension, energy, warmth, stillness, breath..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Insights or meaning</label>
            <textarea
              value={form.insightsOrMeaning}
              onChange={(e) => setForm({ ...form, insightsOrMeaning: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What this revealed about you, a need, a truth, or a possibility"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">How this helped</label>
            <textarea
              value={form.howItHelped}
              onChange={(e) => setForm({ ...form, howItHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Regulation, expression, connection, joy, processing..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind word to yourself about this creative act..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to remember..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Additional notes (optional)"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately on this device'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Creativity Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first creative expression is waiting.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.mediumOrActivity && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Medium:</span> {entry.mediumOrActivity}</p>
                  )}
                  {entry.whatEmerged && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emerged:</span> {entry.whatEmerged}</p>
                  )}
                  {entry.emotionsDuringAfter && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsDuringAfter}</p>
                  )}
                  {entry.insightsOrMeaning && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Insights:</span> {entry.insightsOrMeaning}</p>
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
