'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const CURIOSITY_KEY = 'nxx-private-curiosity-encrypted';

interface CuriosityEntry {
  id: string;
  date: string;
  title: string;
  spark: string;
  questions: string;
  exploration: string;
  insights: string;
  emotions: string;
  expansion: string;
  nextCuriosity: string;
  valuesConnected: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Curiosity & Learning vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCuriosityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CuriosityEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    spark: '',
    questions: '',
    exploration: '',
    insights: '',
    emotions: '',
    expansion: '',
    nextCuriosity: '',
    valuesConnected: '',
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
        const encrypted = localStorage.getItem(CURIOSITY_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load curiosity entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: CuriosityEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(CURIOSITY_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.spark.trim()) {
      setMessage('Please add at least a title or what sparked your curiosity.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: CuriosityEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      spark: '',
      questions: '',
      exploration: '',
      insights: '',
      emotions: '',
      expansion: '',
      nextCuriosity: '',
      valuesConnected: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Curiosity entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this curiosity entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Curiosity vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
              ← Dashboard
            </Link>
            <h1 className="text-3xl font-light mt-2">Curiosity & Learning Vault</h1>
            <p className="text-gray-400 text-sm mt-1">
              Private device-only space to notice, explore, and nurture curiosity. Nothing is sent to any server.
            </p>
          </div>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-10">
          <h2 className="text-lg font-medium mb-4">New Curiosity Entry</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title or topic</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What are you curious about?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What sparked this curiosity?</label>
            <textarea
              value={form.spark}
              onChange={(e) => setForm({ ...form, spark: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A moment, question, experience, or noticing..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Questions arising</label>
            <textarea
              value={form.questions}
              onChange={(e) => setForm({ ...form, questions: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What do you wonder? What would you like to understand?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What you explored or learned</label>
            <textarea
              value={form.exploration}
              onChange={(e) => setForm({ ...form, exploration: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Insights or discoveries</label>
            <textarea
              value={form.insights}
              onChange={(e) => setForm({ ...form, insights: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions while exploring</label>
              <input
                type="text"
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Wonder, excitement, calm, uncertainty..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">How this expands you</label>
              <input
                type="text"
                value={form.expansion}
                onChange={(e) => setForm({ ...form, expansion: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Next curiosity or gentle next step</label>
            <input
              type="text"
              value={form.nextCuriosity}
              onChange={(e) => setForm({ ...form, nextCuriosity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Values connected</label>
            <input
              type="text"
              value={form.valuesConnected}
              onChange={(e) => setForm({ ...form, valuesConnected: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion or kindness note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A gentle note to yourself about this exploration..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Curiosity Entry'}
          </button>
          {message && <p className="text-green-400 text-sm mt-3 text-center">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Private Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Begin by noticing a spark of curiosity above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">{entry.title || 'Untitled curiosity'}</h3>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.spark && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Spark:</span> {entry.spark}</p>}
                  {entry.insights && <p className="text-sm"><span className="text-gray-500">Insights:</span> {entry.insights}</p>}
                  {entry.emotions && <p className="text-sm"><span className="text-gray-500">Emotions:</span> {entry.emotions}</p>}
                  {entry.reflection && <p className="text-sm mt-2 text-gray-400 italic">{entry.reflection}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
