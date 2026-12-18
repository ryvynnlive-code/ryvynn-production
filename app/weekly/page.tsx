'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const WEEKLY_KEY = 'nxx-private-weekly-encrypted';

interface WeeklyEntry {
  id: string;
  date: string;
  weekOf: string;
  highlights: string;
  challenges: string;
  patternsNoticed: string;
  skillsPracticed: string;
  emotions: string;
  bodySensations: string;
  learningOrInsight: string;
  selfCompassionNote: string;
  intentionForNextWeek: string;
  overallRating: number;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Weekly Review vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateWeeklyReviewPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<WeeklyEntry[]>([]);
  const [form, setForm] = useState({
    weekOf: new Date().toISOString().slice(0, 10),
    highlights: '',
    challenges: '',
    patternsNoticed: '',
    skillsPracticed: '',
    emotions: '',
    bodySensations: '',
    learningOrInsight: '',
    selfCompassionNote: '',
    intentionForNextWeek: '',
    overallRating: 5,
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(WEEKLY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error(e);
        setMessage('Could not decrypt vault. Check passphrase or start fresh.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(next: WeeklyEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(WEEKLY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.highlights.trim() && !form.challenges.trim() && !form.learningOrInsight.trim()) {
      setMessage('Please add at least one highlight, challenge, or insight.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: WeeklyEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 10),
      ...form,
    };
    const next = [entry, ...entries].slice(0, 52); // keep ~1 year of weeks
    await saveEntries(next);
    setForm({
      weekOf: new Date().toISOString().slice(0, 10),
      highlights: '',
      challenges: '',
      patternsNoticed: '',
      skillsPracticed: '',
      emotions: '',
      bodySensations: '',
      learningOrInsight: '',
      selfCompassionNote: '',
      intentionForNextWeek: '',
      overallRating: 5,
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Weekly review saved privately on this device.');
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this weekly review? This cannot be undone.')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
  }

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">📅</div>
          <p className="text-gray-400">Loading private vault…</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <PrivacyAssurance />
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Weekly Review & Integration
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Private, device-only vault for reflecting on your week, noticing patterns, practicing self-compassion, and setting intentions. Nothing is stored on any server.
          </p>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Week of (or label)</label>
            <input
              type="text"
              value={form.weekOf}
              onChange={(e) => setForm({ ...form, weekOf: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              placeholder="e.g. 2026-12-15 or Week of Dec 15"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Highlights — what went well</label>
            <textarea
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={3}
              placeholder="Moments of progress, connection, or small wins…"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenges</label>
            <textarea
              value={form.challenges}
              onChange={(e) => setForm({ ...form, challenges: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={3}
              placeholder="What felt difficult or draining…"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Patterns noticed</label>
            <textarea
              value={form.patternsNoticed}
              onChange={(e) => setForm({ ...form, patternsNoticed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="Recurring triggers, emotions, body signals, or helpful responses…"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Skills practiced</label>
            <textarea
              value={form.skillsPracticed}
              onChange={(e) => setForm({ ...form, skillsPracticed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="Breathing, grounding, self-compassion, boundaries, etc."
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
              <input
                type="text"
                value={form.emotions}
                onChange={(e) => setForm({ ...form, emotions: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                placeholder="e.g. anxious, grateful, tired, hopeful"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
              <input
                type="text"
                value={form.bodySensations}
                onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                placeholder="e.g. tension in shoulders, lightness in chest"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Learning or insight</label>
            <textarea
              value={form.learningOrInsight}
              onChange={(e) => setForm({ ...form, learningOrInsight: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="What became clearer this week?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="How can you be kind to yourself about this week?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Intention for next week</label>
            <textarea
              value={form.intentionForNextWeek}
              onChange={(e) => setForm({ ...form, intentionForNextWeek: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
              placeholder="One gentle focus or practice…"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Overall rating (1–10)</label>
            <input
              type="range"
              min={1}
              max={10}
              value={form.overallRating}
              onChange={(e) => setForm({ ...form, overallRating: Number(e.target.value) })}
              className="w-full"
            />
            <div className="text-sm text-gray-500 text-center">{form.overallRating}/10</div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={3}
              placeholder="Anything else you want to hold or release…"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              rows={2}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately…' : 'Save Weekly Review (device only)'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Previous Reviews ({entries.length})</h2>
          {entries.length === 0 && (
            <p className="text-gray-500 text-sm">No reviews yet. Your first entry will appear here, encrypted on this device only.</p>
          )}
          {entries.map((entry) => (
            <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5 relative">
              <button
                onClick={() => deleteEntry(entry.id)}
                className="absolute top-3 right-3 text-xs text-red-400 hover:text-red-300"
                title="Delete"
              >
                Delete
              </button>
              <div className="text-xs text-gray-500 mb-2">
                {entry.date} · Week of {entry.weekOf} · Rating {entry.overallRating}/10
              </div>
              {entry.highlights && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Highlights:</span> {entry.highlights}</p>
              )}
              {entry.challenges && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Challenges:</span> {entry.challenges}</p>
              )}
              {entry.patternsNoticed && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Patterns:</span> {entry.patternsNoticed}</p>
              )}
              {entry.skillsPracticed && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Skills:</span> {entry.skillsPracticed}</p>
              )}
              {entry.learningOrInsight && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Insight:</span> {entry.learningOrInsight}</p>
              )}
              {entry.selfCompassionNote && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Compassion:</span> {entry.selfCompassionNote}</p>
              )}
              {entry.intentionForNextWeek && (
                <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intention:</span> {entry.intentionForNextWeek}</p>
              )}
              {entry.reflection && (
                <p className="text-sm text-gray-400 mt-2 italic">{entry.reflection}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
