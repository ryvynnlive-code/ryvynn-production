'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const INNERCRITIC_KEY = 'nxx-private-innercritic-encrypted';

interface InnerCriticEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  criticMessage: string;
  intensityOfCritic: string;
  emotionsTriggered: string;
  bodySensations: string;
  possibleOrigins: string;
  protectiveFunctionOfCritic: string;
  whatTheCriticNeeds: string;
  compassionateResponse: string;
  alternativePerspective: string;
  intensityAfter: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Inner Critic Dialogue vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateInnerCriticPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<InnerCriticEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    criticMessage: '',
    intensityOfCritic: '',
    emotionsTriggered: '',
    bodySensations: '',
    possibleOrigins: '',
    protectiveFunctionOfCritic: '',
    whatTheCriticNeeds: '',
    compassionateResponse: '',
    alternativePerspective: '',
    intensityAfter: '',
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
        const encrypted = localStorage.getItem(INNERCRITIC_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load inner critic entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: InnerCriticEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(INNERCRITIC_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.criticMessage.trim()) {
      setMessage('Please add at least a title or the critic message.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: InnerCriticEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      situationOrTrigger: '',
      criticMessage: '',
      intensityOfCritic: '',
      emotionsTriggered: '',
      bodySensations: '',
      possibleOrigins: '',
      protectiveFunctionOfCritic: '',
      whatTheCriticNeeds: '',
      compassionateResponse: '',
      alternativePerspective: '',
      intensityAfter: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Inner Critic Dialogue entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this inner critic entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Inner Critic Dialogue vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold mt-2">Inner Critic Dialogue & Compassionate Response</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to notice the inner critic, explore its message and protective function, and practice a compassionate response — all stored only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-5 mb-8">
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this dialogue"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Situation or trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What activated the critic?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Critic message</label>
            <textarea
              value={form.criticMessage}
              onChange={(e) => setForm({ ...form, criticMessage: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did the inner critic say?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity of critic (1-10)</label>
            <input
              type="text"
              value={form.intensityOfCritic}
              onChange={(e) => setForm({ ...form, intensityOfCritic: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="1 = quiet, 10 = overwhelming"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions triggered</label>
            <textarea
              value={form.emotionsTriggered}
              onChange={(e) => setForm({ ...form, emotionsTriggered: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Shame, anxiety, sadness, anger..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tight chest, sinking stomach, tension..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Possible origins</label>
            <textarea
              value={form.possibleOrigins}
              onChange={(e) => setForm({ ...form, possibleOrigins: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Early messages, past experiences that shaped this voice..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Protective function of the critic</label>
            <textarea
              value={form.protectiveFunctionOfCritic}
              onChange={(e) => setForm({ ...form, protectiveFunctionOfCritic: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What is it trying to protect you from or achieve?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What the critic needs</label>
            <textarea
              value={form.whatTheCriticNeeds}
              onChange={(e) => setForm({ ...form, whatTheCriticNeeds: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Reassurance, rest, acknowledgment, safety..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Compassionate response</label>
            <textarea
              value={form.compassionateResponse}
              onChange={(e) => setForm({ ...form, compassionateResponse: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How can you respond with kindness and wisdom?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Alternative perspective</label>
            <textarea
              value={form.alternativePerspective}
              onChange={(e) => setForm({ ...form, alternativePerspective: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A more balanced or supportive view"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
            <input
              type="text"
              value={form.intensityAfter}
              onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong is the critic now?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you notice or learn?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your reflections stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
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
                  {entry.criticMessage && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Critic:</span> {entry.criticMessage}</p>
                  )}
                  {entry.compassionateResponse && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Response:</span> {entry.compassionateResponse}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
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
