'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const URGESURFING_KEY = 'nxx-private-urgesurfing-encrypted';

interface UrgeSurfingEntry {
  id: string;
  date: string;
  title: string;
  urgeDescription: string;
  intensityBefore: string;
  triggerOrContext: string;
  bodySensations: string;
  thoughtsAndEmotions: string;
  practiceDescription: string;
  durationMinutes: string;
  intensityAfter: string;
  whatHelped: string;
  outcome: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Urge Surfing vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateUrgeSurfingPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<UrgeSurfingEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    urgeDescription: '',
    intensityBefore: '',
    triggerOrContext: '',
    bodySensations: '',
    thoughtsAndEmotions: '',
    practiceDescription: '',
    durationMinutes: '',
    intensityAfter: '',
    whatHelped: '',
    outcome: '',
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
        const encrypted = localStorage.getItem(URGESURFING_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load urge surfing entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: UrgeSurfingEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(URGESURFING_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.urgeDescription.trim() && !form.title.trim()) {
      setMessage('Please describe the urge or give it a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: UrgeSurfingEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      urgeDescription: '',
      intensityBefore: '',
      triggerOrContext: '',
      bodySensations: '',
      thoughtsAndEmotions: '',
      practiceDescription: '',
      durationMinutes: '',
      intensityAfter: '',
      whatHelped: '',
      outcome: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Urge surfing practice saved privately on this device.');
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Urge Surfing Practice</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only log for riding the wave of urges and cravings. Nothing is stored on any server.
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
              placeholder="e.g. Evening craving, work stress impulse"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Urge / Craving Description</label>
            <textarea
              value={form.urgeDescription}
              onChange={(e) => setForm({ ...form, urgeDescription: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did the urge feel like or want you to do?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity Before (1–10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 7"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Trigger / Context</label>
              <input
                type="text"
                value={form.triggerOrContext}
                onChange={(e) => setForm({ ...form, triggerOrContext: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="What was happening?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Where and how did you notice the urge in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Thoughts & Emotions</label>
            <textarea
              value={form.thoughtsAndEmotions}
              onChange={(e) => setForm({ ...form, thoughtsAndEmotions: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What thoughts or feelings accompanied the urge?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Practice Description (how you surfed the wave)</label>
            <textarea
              value={form.practiceDescription}
              onChange={(e) => setForm({ ...form, practiceDescription: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Describe noticing, allowing, observing the urge rise and fall without acting…"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration (minutes)</label>
              <input
                type="text"
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity After (1–10)</label>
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
            <label className="block text-sm text-gray-400 mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Breath, grounding, delay technique, support, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome</label>
            <textarea
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Did the urge pass? What did you choose instead?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Kind words to yourself about this practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you learn? How might this support future moments?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any additional context…"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Practice Privately'}
          </button>
          {message && <p className="text-center text-sm text-ryvynn-cyan">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Urge Surfing Practices ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Add one above — they stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || 'Urge Surfing Practice'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.urgeDescription && <p className="text-sm text-gray-300"><span className="text-gray-500">Urge:</span> {entry.urgeDescription}</p>}
                {entry.intensityBefore && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity before:</span> {entry.intensityBefore}</p>}
                {entry.triggerOrContext && <p className="text-sm text-gray-300"><span className="text-gray-500">Trigger:</span> {entry.triggerOrContext}</p>}
                {entry.bodySensations && <p className="text-sm text-gray-300"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>}
                {entry.practiceDescription && <p className="text-sm text-gray-300"><span className="text-gray-500">Practice:</span> {entry.practiceDescription}</p>}
                {entry.intensityAfter && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity after:</span> {entry.intensityAfter}</p>}
                {entry.whatHelped && <p className="text-sm text-gray-300"><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>}
                {entry.outcome && <p className="text-sm text-gray-300"><span className="text-gray-500">Outcome:</span> {entry.outcome}</p>}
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
