'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const FUTURESELF_KEY = 'nxx-private-futureself-encrypted';

interface FutureSelfEntry {
  id: string;
  date: string;
  title: string;
  currentSituationOrChallenge: string;
  presentSelfFeeling: string;
  messageFromFutureSelf: string;
  qualitiesOrWisdomEmbodied: string;
  adviceOrPerspectiveOffered: string;
  valuesAlignment: string;
  intensityBefore: string;
  intensityAfter: string;
  bodySensations: string;
  whatShiftedOrFeltDifferent: string;
  committedActionInspired: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Future Self Dialogue vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateFutureSelfPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<FutureSelfEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    currentSituationOrChallenge: '',
    presentSelfFeeling: '',
    messageFromFutureSelf: '',
    qualitiesOrWisdomEmbodied: '',
    adviceOrPerspectiveOffered: '',
    valuesAlignment: '',
    intensityBefore: '',
    intensityAfter: '',
    bodySensations: '',
    whatShiftedOrFeltDifferent: '',
    committedActionInspired: '',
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
        const raw = localStorage.getItem(FUTURESELF_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load future self entries', e);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, user]);

  async function saveEntries(next: FutureSelfEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(FUTURESELF_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const newEntry: FutureSelfEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      currentSituationOrChallenge: '',
      presentSelfFeeling: '',
      messageFromFutureSelf: '',
      qualitiesOrWisdomEmbodied: '',
      adviceOrPerspectiveOffered: '',
      valuesAlignment: '',
      intensityBefore: '',
      intensityAfter: '',
      bodySensations: '',
      whatShiftedOrFeltDifferent: '',
      committedActionInspired: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Future Self Dialogue entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this future self entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Future Self Dialogue vault...</p>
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
          <h1 className="text-2xl font-semibold mt-2">Future Self Dialogue & Mentorship</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to consult your wise future self, receive guidance, and align present choices with the person you are becoming — all stored only on this device.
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
            <label className="block text-sm text-gray-400 mb-1">Current situation or challenge</label>
            <textarea
              value={form.currentSituationOrChallenge}
              onChange={(e) => setForm({ ...form, currentSituationOrChallenge: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What are you facing right now?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Present self feeling</label>
            <textarea
              value={form.presentSelfFeeling}
              onChange={(e) => setForm({ ...form, presentSelfFeeling: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How does the current you feel about this?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Message from future self</label>
            <textarea
              value={form.messageFromFutureSelf}
              onChange={(e) => setForm({ ...form, messageFromFutureSelf: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What does the wiser future you want to say?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Qualities or wisdom the future self embodies</label>
            <textarea
              value={form.qualitiesOrWisdomEmbodied}
              onChange={(e) => setForm({ ...form, qualitiesOrWisdomEmbodied: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Calm, clarity, compassion, strength..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Advice or perspective offered</label>
            <textarea
              value={form.adviceOrPerspectiveOffered}
              onChange={(e) => setForm({ ...form, adviceOrPerspectiveOffered: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Specific guidance or reframing"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Values alignment</label>
            <textarea
              value={form.valuesAlignment}
              onChange={(e) => setForm({ ...form, valuesAlignment: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How does this connect to what matters most?"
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
                placeholder="Distress or uncertainty"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Hope or clarity"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shifted in the body?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What shifted or felt different</label>
            <textarea
              value={form.whatShiftedOrFeltDifferent}
              onChange={(e) => setForm({ ...form, whatShiftedOrFeltDifferent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Perspective, emotion, energy..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Committed action inspired</label>
            <textarea
              value={form.committedActionInspired}
              onChange={(e) => setForm({ ...form, committedActionInspired: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="One small step the future self suggests"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Kind words to yourself in this process"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What stands out from this dialogue?"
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
            className="w-full bg-ryvynn-purple hover:bg-purple-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving privately...' : 'Save Future Self Dialogue Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Begin a dialogue with your future self above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">{entry.title || 'Untitled Dialogue'}</h3>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.currentSituationOrChallenge && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Situation:</span> {entry.currentSituationOrChallenge}</p>
                  )}
                  {entry.messageFromFutureSelf && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Message:</span> {entry.messageFromFutureSelf}</p>
                  )}
                  {entry.adviceOrPerspectiveOffered && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Advice:</span> {entry.adviceOrPerspectiveOffered}</p>
                  )}
                  {entry.committedActionInspired && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Action:</span> {entry.committedActionInspired}</p>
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
