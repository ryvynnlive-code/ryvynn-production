'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SAVORING_KEY = 'nxx-private-savoring-encrypted';

interface SavoringEntry {
  id: string;
  date: string;
  title: string;
  momentType: string;
  description: string;
  sensoryDetails: string;
  emotionsFelt: string;
  intensityBefore: string;
  intensityAfter: string;
  strategiesUsed: string;
  valuesConnected: string;
  meaningOrImpact: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Savoring vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSavoringPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SavoringEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    momentType: '',
    description: '',
    sensoryDetails: '',
    emotionsFelt: '',
    intensityBefore: '',
    intensityAfter: '',
    strategiesUsed: '',
    valuesConnected: '',
    meaningOrImpact: '',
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
        const encrypted = localStorage.getItem(SAVORING_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load savoring entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: SavoringEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(SAVORING_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.description.trim() && !form.title.trim()) {
      setMessage('Please describe the moment or give the entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: SavoringEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      momentType: '',
      description: '',
      sensoryDetails: '',
      emotionsFelt: '',
      intensityBefore: '',
      intensityAfter: '',
      strategiesUsed: '',
      valuesConnected: '',
      meaningOrImpact: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Savoring entry saved privately on this device.');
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-purple mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-ryvynn-purple mb-1">Savoring & Positive Emotion Vault</h1>
            <p className="text-gray-400 text-sm">Private, device-only practice for amplifying positive moments. Nothing leaves this device.</p>
          </div>
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl p-6 mb-8 border border-gray-800">
          <h2 className="text-xl font-semibold mb-4">New Savoring Entry</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="A quiet morning coffee..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Moment type</label>
              <select
                value={form.momentType}
                onChange={(e) => setForm({ ...form, momentType: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              >
                <option value="">Select...</option>
                <option value="Present experience">Present experience</option>
                <option value="Past recall">Past recall</option>
                <option value="Future anticipation">Future anticipation</option>
                <option value="Shared moment">Shared moment</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Description of the moment</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What happened? Who was there? What made it special?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Sensory details (sight, sound, touch, taste, smell)</label>
            <textarea
              value={form.sensoryDetails}
              onChange={(e) => setForm({ ...form, sensoryDetails: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions felt</label>
              <input
                type="text"
                value={form.emotionsFelt}
                onChange={(e) => setForm({ ...form, emotionsFelt: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Joy, peace, warmth..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Savoring strategies used</label>
            <input
              type="text"
              value={form.strategiesUsed}
              onChange={(e) => setForm({ ...form, strategiesUsed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Shared with someone, built a memory, celebrated, absorbed, expressed gratitude..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Values connected</label>
              <input
                type="text"
                value={form.valuesConnected}
                onChange={(e) => setForm({ ...form, valuesConnected: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Meaning or impact</label>
              <input
                type="text"
                value={form.meaningOrImpact}
                onChange={(e) => setForm({ ...form, meaningOrImpact: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion or kindness note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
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

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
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
            {saving ? 'Saving privately...' : 'Save Savoring Entry'}
          </button>
          {message && <p className="text-green-400 text-sm mt-3 text-center">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Private Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Begin by savoring a moment above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">{entry.title || 'Untitled moment'}</h3>
                      <p className="text-xs text-gray-500">{entry.date} · {entry.momentType}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.description && <p className="text-sm text-gray-300 mb-2">{entry.description}</p>}
                  {entry.emotionsFelt && <p className="text-sm"><span className="text-gray-500">Emotions:</span> {entry.emotionsFelt}</p>}
                  {(entry.intensityBefore || entry.intensityAfter) && (
                    <p className="text-sm"><span className="text-gray-500">Intensity:</span> {entry.intensityBefore || '—'} → {entry.intensityAfter || '—'}</p>
                  )}
                  {entry.strategiesUsed && <p className="text-sm"><span className="text-gray-500">Strategies:</span> {entry.strategiesUsed}</p>}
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
