'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const AFTERCARE_KEY = 'nxx-private-aftercare-encrypted';

interface AftercareEntry {
  id: string;
  date: string;
  title: string;
  situation: string;
  whatHappened: string;
  emotionsDuring: string;
  bodySensations: string;
  whatHelped: string;
  whatDidNotHelp: string;
  intensityBefore: string;
  intensityAfter: string;
  safetyNow: string;
  lessons: string;
  nextSteps: string;
  selfCompassion: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Crisis Aftercare & Debrief vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateAftercarePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<AftercareEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situation: '',
    whatHappened: '',
    emotionsDuring: '',
    bodySensations: '',
    whatHelped: '',
    whatDidNotHelp: '',
    intensityBefore: '',
    intensityAfter: '',
    safetyNow: '',
    lessons: '',
    nextSteps: '',
    selfCompassion: '',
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
        const encrypted = localStorage.getItem(AFTERCARE_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load aftercare entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: AftercareEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(AFTERCARE_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situation.trim() && !form.whatHappened.trim()) {
      setMessage('Please describe the situation or what happened.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: AftercareEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      situation: '',
      whatHappened: '',
      emotionsDuring: '',
      bodySensations: '',
      whatHelped: '',
      whatDidNotHelp: '',
      intensityBefore: '',
      intensityAfter: '',
      safetyNow: '',
      lessons: '',
      nextSteps: '',
      selfCompassion: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Aftercare note saved privately on this device.');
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Crisis Aftercare & Debrief</h1>
          <p className="text-gray-400 text-sm">
            Private space to process after a difficult moment, crisis, or intense experience. What helped, what you learned, and how you are now. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-sm text-green-200">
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
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Short label for this entry"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation / Context</label>
            <textarea
              value={form.situation}
              onChange={(e) => setForm({ ...form, situation: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What was happening? When/where?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What happened</label>
            <textarea
              value={form.whatHappened}
              onChange={(e) => setForm({ ...form, whatHappened: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={3}
              placeholder="Brief description of the experience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions during</label>
            <input
              type="text"
              value={form.emotionsDuring}
              onChange={(e) => setForm({ ...form, emotionsDuring: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Fear, overwhelm, numbness, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <input
              type="text"
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Tight chest, racing heart, heaviness..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Peak intensity"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
                placeholder="Now or after supports"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Skills, people, grounding, rest, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What did not help</label>
            <textarea
              value={form.whatDidNotHelp}
              onChange={(e) => setForm({ ...form, whatDidNotHelp: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Things that made it harder or were unhelpful"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Safety now</label>
            <input
              type="text"
              value={form.safetyNow}
              onChange={(e) => setForm({ ...form, safetyNow: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              placeholder="Current sense of safety or next protective step"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Lessons or insights</label>
            <textarea
              value={form.lessons}
              onChange={(e) => setForm({ ...form, lessons: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What you notice or learned"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Next steps or supports</label>
            <textarea
              value={form.nextSteps}
              onChange={(e) => setForm({ ...form, nextSteps: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="What will you do or lean on next"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassion}
              onChange={(e) => setForm({ ...form, selfCompassion: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Kind words to yourself about this"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Overall thoughts"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-ryvynn-cyan"
              rows={2}
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-cyan text-black font-semibold py-2 rounded-lg hover:bg-ryvynn-cyan/90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Save Aftercare Note'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your aftercare notes stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/20 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Aftercare note'}</p>
                    <p className="text-gray-500 text-xs">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.situation && <p className="mt-1"><span className="text-gray-400">Situation:</span> {entry.situation}</p>}
                {entry.whatHappened && <p className="mt-1"><span className="text-gray-400">What happened:</span> {entry.whatHappened}</p>}
                {entry.emotionsDuring && <p className="mt-1"><span className="text-gray-400">Emotions:</span> {entry.emotionsDuring}</p>}
                {entry.bodySensations && <p className="mt-1"><span className="text-gray-400">Body:</span> {entry.bodySensations}</p>}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="mt-1 text-gray-400">Intensity: {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                )}
                {entry.whatHelped && <p className="mt-1"><span className="text-gray-400">Helped:</span> {entry.whatHelped}</p>}
                {entry.whatDidNotHelp && <p className="mt-1"><span className="text-gray-400">Did not help:</span> {entry.whatDidNotHelp}</p>}
                {entry.safetyNow && <p className="mt-1"><span className="text-gray-400">Safety now:</span> {entry.safetyNow}</p>}
                {entry.lessons && <p className="mt-1"><span className="text-gray-400">Lessons:</span> {entry.lessons}</p>}
                {entry.nextSteps && <p className="mt-1"><span className="text-gray-400">Next steps:</span> {entry.nextSteps}</p>}
                {entry.selfCompassion && <p className="mt-1"><span className="text-gray-400">Self-compassion:</span> {entry.selfCompassion}</p>}
                {entry.reflection && <p className="mt-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1"><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
