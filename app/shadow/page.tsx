'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SHADOW_KEY = 'nxx-private-shadow-encrypted';

interface ShadowEntry {
  id: string;
  date: string;
  title: string;
  shadowAspectOrQuality: string;
  howItShowsUp: string;
  emotionsTriggered: string;
  bodySensations: string;
  originsOrTriggers: string;
  whatItProtectsOrNeeds: string;
  compassionateDialogue: string;
  integrationSteps: string;
  giftsOrStrengthsInShadow: string;
  intensityBefore: string;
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
      'Set a private passphrase for your encrypted Shadow Work & Integration vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateShadowPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ShadowEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    shadowAspectOrQuality: '',
    howItShowsUp: '',
    emotionsTriggered: '',
    bodySensations: '',
    originsOrTriggers: '',
    whatItProtectsOrNeeds: '',
    compassionateDialogue: '',
    integrationSteps: '',
    giftsOrStrengthsInShadow: '',
    intensityBefore: '',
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
        const encrypted = localStorage.getItem(SHADOW_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load shadow entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: ShadowEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(SHADOW_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.shadowAspectOrQuality.trim()) {
      setMessage('Please add at least a title or the shadow aspect.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: ShadowEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      shadowAspectOrQuality: '',
      howItShowsUp: '',
      emotionsTriggered: '',
      bodySensations: '',
      originsOrTriggers: '',
      whatItProtectsOrNeeds: '',
      compassionateDialogue: '',
      integrationSteps: '',
      giftsOrStrengthsInShadow: '',
      intensityBefore: '',
      intensityAfter: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Shadow Work & Integration entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this shadow entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Shadow Work & Integration vault...</p>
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
          <h1 className="text-2xl font-semibold mt-2">Shadow Work & Integration</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to explore disowned aspects of self, their protective functions, and pathways toward compassionate integration — all stored only on this device.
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
              placeholder="A short name for this shadow exploration"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Shadow aspect or quality</label>
            <textarea
              value={form.shadowAspectOrQuality}
              onChange={(e) => setForm({ ...form, shadowAspectOrQuality: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anger, neediness, ambition, vulnerability, jealousy..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">How it shows up</label>
            <textarea
              value={form.howItShowsUp}
              onChange={(e) => setForm({ ...form, howItShowsUp: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Behaviors, projections, judgments, dreams, body signals..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions triggered</label>
            <textarea
              value={form.emotionsTriggered}
              onChange={(e) => setForm({ ...form, emotionsTriggered: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Shame, fear, rage, longing, numbness..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tightness, heat, heaviness, restlessness..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Origins or triggers</label>
            <textarea
              value={form.originsOrTriggers}
              onChange={(e) => setForm({ ...form, originsOrTriggers: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Early messages, past events, current situations that activate it..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What it protects or needs</label>
            <textarea
              value={form.whatItProtectsOrNeeds}
              onChange={(e) => setForm({ ...form, whatItProtectsOrNeeds: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Safety, belonging, power, rest, recognition..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Compassionate dialogue</label>
            <textarea
              value={form.compassionateDialogue}
              onChange={(e) => setForm({ ...form, compassionateDialogue: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you might say to this part with kindness and curiosity..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Integration steps</label>
            <textarea
              value={form.integrationSteps}
              onChange={(e) => setForm({ ...form, integrationSteps: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Small actions, boundaries, expressions, or acknowledgments..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Gifts or strengths in the shadow</label>
            <textarea
              value={form.giftsOrStrengthsInShadow}
              onChange={(e) => setForm({ ...form, giftsOrStrengthsInShadow: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Energy, honesty, protection, creativity, discernment..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about this work..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you notice, what shifted, what remains open..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to keep private here..."
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-medium py-2.5 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Save Shadow Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Shadow Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your reflections stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled Shadow Work'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.shadowAspectOrQuality && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Aspect:</span> {entry.shadowAspectOrQuality}</p>
                  )}
                  {entry.howItShowsUp && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Shows up:</span> {entry.howItShowsUp}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300 mt-2">{entry.reflection}</p>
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
