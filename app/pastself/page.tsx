'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const PASTSELF_KEY = 'nxx-private-pastself-encrypted';

interface PastSelfEntry {
  id: string;
  date: string;
  title: string;
  ageOrTimePeriod: string;
  situationOrMemory: string;
  whatPastSelfWasFeeling: string;
  whatPastSelfNeededThen: string;
  messageOfCompassion: string;
  whatIKnowNow: string;
  howItServesOrTeachesMe: string;
  intensityBefore: string;
  intensityAfter: string;
  bodySensations: string;
  whatShiftedOrFeltDifferent: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Past Self Dialogue vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivatePastSelfPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<PastSelfEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    ageOrTimePeriod: '',
    situationOrMemory: '',
    whatPastSelfWasFeeling: '',
    whatPastSelfNeededThen: '',
    messageOfCompassion: '',
    whatIKnowNow: '',
    howItServesOrTeachesMe: '',
    intensityBefore: '',
    intensityAfter: '',
    bodySensations: '',
    whatShiftedOrFeltDifferent: '',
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
        const raw = localStorage.getItem(PASTSELF_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load past self entries', e);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, user]);

  async function saveEntries(next: PastSelfEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(PASTSELF_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const newEntry: PastSelfEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      ageOrTimePeriod: '',
      situationOrMemory: '',
      whatPastSelfWasFeeling: '',
      whatPastSelfNeededThen: '',
      messageOfCompassion: '',
      whatIKnowNow: '',
      howItServesOrTeachesMe: '',
      intensityBefore: '',
      intensityAfter: '',
      bodySensations: '',
      whatShiftedOrFeltDifferent: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Past Self Dialogue entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this past self entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Past Self Dialogue vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-ryvynn-purple">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Past Self Dialogue & Compassion</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to meet a younger version of yourself with compassion, acknowledge what was needed, and integrate the wisdom of what you know now.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950/50 border border-green-800 rounded-lg text-green-300 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this dialogue"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Age or time period</label>
            <input
              type="text"
              value={form.ageOrTimePeriod}
              onChange={(e) => setForm({ ...form, ageOrTimePeriod: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g. age 12, during college, last year..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or memory</label>
            <textarea
              value={form.situationOrMemory}
              onChange={(e) => setForm({ ...form, situationOrMemory: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What was happening for that past self?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What the past self was feeling</label>
            <textarea
              value={form.whatPastSelfWasFeeling}
              onChange={(e) => setForm({ ...form, whatPastSelfWasFeeling: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Emotions, body sensations, thoughts at the time"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What the past self needed then</label>
            <textarea
              value={form.whatPastSelfNeededThen}
              onChange={(e) => setForm({ ...form, whatPastSelfNeededThen: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Safety, understanding, support, kindness, boundaries..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Message of compassion from present self</label>
            <textarea
              value={form.messageOfCompassion}
              onChange={(e) => setForm({ ...form, messageOfCompassion: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What would you say to that past self with kindness now?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I know now</label>
            <textarea
              value={form.whatIKnowNow}
              onChange={(e) => setForm({ ...form, whatIKnowNow: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Perspective, resources, or truth available to you today"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How this serves or teaches me</label>
            <textarea
              value={form.howItServesOrTeachesMe}
              onChange={(e) => setForm({ ...form, howItServesOrTeachesMe: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What strength, boundary, or wisdom emerged from this?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Distress or heaviness"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="Softness or integration"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <input
              type="text"
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What shifted in the body during or after?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What shifted or felt different</label>
            <textarea
              value={form.whatShiftedOrFeltDifferent}
              onChange={(e) => setForm({ ...form, whatShiftedOrFeltDifferent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Perspective, emotion, energy, relationship to the memory..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Kind words to yourself in this process"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What are you taking with you?"
            />
          </div>

          <div>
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
            {saving ? 'Saving privately...' : 'Save Past Self Dialogue Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Begin a dialogue with a past self above.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">{entry.title || 'Untitled Dialogue'}</h3>
                      <p className="text-xs text-gray-500">{entry.date} {entry.ageOrTimePeriod && `· ${entry.ageOrTimePeriod}`}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.situationOrMemory && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Memory:</span> {entry.situationOrMemory}</p>
                  )}
                  {entry.messageOfCompassion && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Compassion:</span> {entry.messageOfCompassion}</p>
                  )}
                  {entry.whatIKnowNow && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Now:</span> {entry.whatIKnowNow}</p>
                  )}
                  {entry.howItServesOrTeachesMe && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Teaching:</span> {entry.howItServesOrTeachesMe}</p>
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
