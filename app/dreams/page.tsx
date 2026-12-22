'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const DREAMS_KEY = 'nxx-private-dreams-encrypted';

interface DreamEntry {
  id: string;
  date: string;
  title: string;
  dreamNarrative: string;
  keySymbolsOrImages: string;
  emotionsInDream: string;
  bodySensationsUponWaking: string;
  associationsOrPersonalMeaning: string;
  possibleThemesOrMessages: string;
  whatItMightBePointingTo: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Dreams & Symbols vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateDreamsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<DreamEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    dreamNarrative: '',
    keySymbolsOrImages: '',
    emotionsInDream: '',
    bodySensationsUponWaking: '',
    associationsOrPersonalMeaning: '',
    possibleThemesOrMessages: '',
    whatItMightBePointingTo: '',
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
        const encrypted = localStorage.getItem(DREAMS_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load dreams entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: DreamEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(DREAMS_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.dreamNarrative.trim()) {
      setMessage('Please add at least a title or the dream narrative.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: DreamEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      dreamNarrative: '',
      keySymbolsOrImages: '',
      emotionsInDream: '',
      bodySensationsUponWaking: '',
      associationsOrPersonalMeaning: '',
      possibleThemesOrMessages: '',
      whatItMightBePointingTo: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Dreams & Symbols entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this dream entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Dreams & Symbols vault...</p>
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
          <h1 className="text-2xl font-semibold mt-2">Dreams & Symbols</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to record and reflect on your dreams, key symbols, emotions, and possible meanings — all stored only on this device.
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
              placeholder="A short name for this dream or reflection"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Dream narrative</label>
            <textarea
              value={form.dreamNarrative}
              onChange={(e) => setForm({ ...form, dreamNarrative: e.target.value })}
              rows={4}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the dream as you remember it..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Key symbols or images</label>
            <textarea
              value={form.keySymbolsOrImages}
              onChange={(e) => setForm({ ...form, keySymbolsOrImages: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="People, places, objects, colors, or recurring images..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions in the dream</label>
            <textarea
              value={form.emotionsInDream}
              onChange={(e) => setForm({ ...form, emotionsInDream: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Fear, wonder, sadness, peace, confusion, joy..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations upon waking</label>
            <textarea
              value={form.bodySensationsUponWaking}
              onChange={(e) => setForm({ ...form, bodySensationsUponWaking: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tension, lightness, residual emotion in the body..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Associations or personal meaning</label>
            <textarea
              value={form.associationsOrPersonalMeaning}
              onChange={(e) => setForm({ ...form, associationsOrPersonalMeaning: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What these symbols or events bring to mind in your life..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Possible themes or messages</label>
            <textarea
              value={form.possibleThemesOrMessages}
              onChange={(e) => setForm({ ...form, possibleThemesOrMessages: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Themes of safety, change, relationship, identity..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What it might be pointing to</label>
            <textarea
              value={form.whatItMightBePointingTo}
              onChange={(e) => setForm({ ...form, whatItMightBePointingTo: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Current life situations, needs, or processes this may relate to..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Kind words toward yourself regarding this dream or process..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any further insights, questions, or integration notes..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you wish to capture..."
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving privately...' : 'Save Dream Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Dream Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your reflections stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled dream'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.dreamNarrative && (
                    <p className="text-sm text-gray-300 mb-2 whitespace-pre-wrap">{entry.dreamNarrative}</p>
                  )}
                  {entry.keySymbolsOrImages && (
                    <p className="text-xs text-gray-400 mb-1"><span className="text-gray-500">Symbols:</span> {entry.keySymbolsOrImages}</p>
                  )}
                  {entry.emotionsInDream && (
                    <p className="text-xs text-gray-400 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsInDream}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-xs text-gray-400 mt-2 whitespace-pre-wrap">{entry.reflection}</p>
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
