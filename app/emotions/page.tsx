'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EMOTIONS_KEY = 'nxx-private-emotions-encrypted';

interface EmotionEntry {
  id: string;
  date: string;
  title: string;
  primaryEmotion: string;
  secondaryEmotions: string;
  intensity: string;
  bodyLocationOrSensations: string;
  associatedThoughts: string;
  contextOrTrigger: string;
  needOrWhatItWants: string;
  whatHelped: string;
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
      'Set a private passphrase for your encrypted Emotions & Feelings vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateEmotionsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<EmotionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    primaryEmotion: '',
    secondaryEmotions: '',
    intensity: '',
    bodyLocationOrSensations: '',
    associatedThoughts: '',
    contextOrTrigger: '',
    needOrWhatItWants: '',
    whatHelped: '',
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
        const encrypted = localStorage.getItem(EMOTIONS_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load emotions entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: EmotionEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(EMOTIONS_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.primaryEmotion.trim() && !form.title.trim()) {
      setMessage('Please name a primary emotion or give the entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: EmotionEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      primaryEmotion: '',
      secondaryEmotions: '',
      intensity: '',
      bodyLocationOrSensations: '',
      associatedThoughts: '',
      contextOrTrigger: '',
      needOrWhatItWants: '',
      whatHelped: '',
      intensityAfter: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Emotion entry saved privately on this device.');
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Emotions & Feelings Vault</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only space for naming emotions with precision, noticing body signals, thoughts, needs, and what helps. Nothing is stored on any server.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. After the difficult conversation, morning anxiety"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Primary Emotion</label>
              <input
                type="text"
                value={form.primaryEmotion}
                onChange={(e) => setForm({ ...form, primaryEmotion: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. sadness, anger, fear, joy, shame"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
              <input
                type="text"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 6"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Secondary / Nuanced Emotions</label>
            <textarea
              value={form.secondaryEmotions}
              onChange={(e) => setForm({ ...form, secondaryEmotions: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. disappointment under the anger, vulnerability, relief mixed in"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Location / Sensations</label>
            <textarea
              value={form.bodyLocationOrSensations}
              onChange={(e) => setForm({ ...form, bodyLocationOrSensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. tight chest, heavy shoulders, butterflies in stomach"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Associated Thoughts</label>
            <textarea
              value={form.associatedThoughts}
              onChange={(e) => setForm({ ...form, associatedThoughts: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Thoughts that came with or fueled this emotion"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Context / Trigger</label>
            <textarea
              value={form.contextOrTrigger}
              onChange={(e) => setForm({ ...form, contextOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was happening when this emotion arose?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Need or What This Emotion Wants</label>
            <textarea
              value={form.needOrWhatItWants}
              onChange={(e) => setForm({ ...form, needOrWhatItWants: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. safety, connection, rest, boundary, understanding"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Breath, naming it, movement, talking, self-compassion, time…"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity After (optional)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 3"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind message to yourself about this feeling"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you notice? Any insight or shift?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save Emotion Entry'}
          </button>
          {message && <p className="text-sm text-green-400 text-center">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Recent Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your private emotion logs will appear here — they stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || entry.primaryEmotion || 'Emotion Entry'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.primaryEmotion && <p className="text-sm text-gray-300"><span className="text-gray-500">Primary:</span> {entry.primaryEmotion} {entry.intensity && `(${entry.intensity}/10)`}</p>}
                {entry.secondaryEmotions && <p className="text-sm text-gray-300"><span className="text-gray-500">Nuanced:</span> {entry.secondaryEmotions}</p>}
                {entry.bodyLocationOrSensations && <p className="text-sm text-gray-300"><span className="text-gray-500">Body:</span> {entry.bodyLocationOrSensations}</p>}
                {entry.associatedThoughts && <p className="text-sm text-gray-300"><span className="text-gray-500">Thoughts:</span> {entry.associatedThoughts}</p>}
                {entry.contextOrTrigger && <p className="text-sm text-gray-300"><span className="text-gray-500">Context:</span> {entry.contextOrTrigger}</p>}
                {entry.needOrWhatItWants && <p className="text-sm text-gray-300"><span className="text-gray-500">Need:</span> {entry.needOrWhatItWants}</p>}
                {entry.whatHelped && <p className="text-sm text-gray-300"><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>}
                {entry.intensityAfter && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity after:</span> {entry.intensityAfter}</p>}
                {entry.selfCompassionNote && <p className="text-sm text-gray-300"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm text-gray-400 italic">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
