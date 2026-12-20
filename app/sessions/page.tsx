'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SESSIONS_KEY = 'nxx-private-sessions-encrypted';

interface SessionEntry {
  id: string;
  date: string;
  title: string;
  sessionDate: string;
  sessionType: string;
  mainTopics: string;
  keyInsights: string;
  homework: string;
  emotionsDuring: string;
  emotionsAfter: string;
  whatHelped: string;
  questionsNext: string;
  selfCompassion: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Therapy Session Notes vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSessionsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SessionEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    sessionDate: '',
    sessionType: '',
    mainTopics: '',
    keyInsights: '',
    homework: '',
    emotionsDuring: '',
    emotionsAfter: '',
    whatHelped: '',
    questionsNext: '',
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
        const encrypted = localStorage.getItem(SESSIONS_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load session entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: SessionEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(SESSIONS_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.mainTopics.trim() && !form.keyInsights.trim()) {
      setMessage('Please describe the session topics or insights.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: SessionEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      sessionDate: '',
      sessionType: '',
      mainTopics: '',
      keyInsights: '',
      homework: '',
      emotionsDuring: '',
      emotionsAfter: '',
      whatHelped: '',
      questionsNext: '',
      selfCompassion: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Session note saved privately on this device.');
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Therapy Session Notes & Homework</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only record of session topics, insights, homework, and reflections. Nothing leaves this device.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title / Label</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. Weekly session – anxiety patterns"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Session Date</label>
              <input
                type="text"
                value={form.sessionDate}
                onChange={(e) => setForm({ ...form, sessionDate: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 2026-12-19 or today"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Session Type</label>
            <input
              type="text"
              value={form.sessionType}
              onChange={(e) => setForm({ ...form, sessionType: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. Individual therapy, group, self-guided, peer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Main Topics Discussed</label>
            <textarea
              value={form.mainTopics}
              onChange={(e) => setForm({ ...form, mainTopics: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What came up? Themes, events, feelings explored…"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Key Insights</label>
            <textarea
              value={form.keyInsights}
              onChange={(e) => setForm({ ...form, keyInsights: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What clicked? New understanding, connections, or realizations…"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Homework / Practices Assigned</label>
            <textarea
              value={form.homework}
              onChange={(e) => setForm({ ...form, homework: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Skills to practice, reflections, exposures, experiments…"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions During</label>
              <input
                type="text"
                value={form.emotionsDuring}
                onChange={(e) => setForm({ ...form, emotionsDuring: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. anxious, relieved, tearful"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions After</label>
              <input
                type="text"
                value={form.emotionsAfter}
                onChange={(e) => setForm({ ...form, emotionsAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. lighter, tired, hopeful"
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
              placeholder="Therapist responses, techniques, your own resources…"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Questions for Next Time</label>
            <textarea
              value={form.questionsNext}
              onChange={(e) => setForm({ ...form, questionsNext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What do you want to explore or clarify next?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassion}
              onChange={(e) => setForm({ ...form, selfCompassion: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind message to yourself about this session…"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Overall sense of the session and what you are taking with you…"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Additional Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private…"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save Session Note'}
          </button>
          {message && <p className="text-sm text-ryvynn-cyan text-center">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Saved Notes ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No session notes yet. Your entries stay encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-xs"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <div className="text-xs text-gray-500 mb-2">
                  Saved {entry.date}
                  {entry.sessionDate && ` · Session ${entry.sessionDate}`}
                  {entry.sessionType && ` · ${entry.sessionType}`}
                </div>
                {entry.title && <h3 className="font-medium text-white mb-2">{entry.title}</h3>}
                {entry.mainTopics && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">Topics:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.mainTopics}</p>
                  </div>
                )}
                {entry.keyInsights && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">Insights:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.keyInsights}</p>
                  </div>
                )}
                {entry.homework && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">Homework:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.homework}</p>
                  </div>
                )}
                {(entry.emotionsDuring || entry.emotionsAfter) && (
                  <p className="text-sm text-gray-400 mb-2">
                    {entry.emotionsDuring && `During: ${entry.emotionsDuring}`}
                    {entry.emotionsDuring && entry.emotionsAfter && ' · '}
                    {entry.emotionsAfter && `After: ${entry.emotionsAfter}`}
                  </p>
                )}
                {entry.whatHelped && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">What helped:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.whatHelped}</p>
                  </div>
                )}
                {entry.questionsNext && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">For next time:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.questionsNext}</p>
                  </div>
                )}
                {entry.selfCompassion && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">Self-compassion:</span>
                    <p className="text-sm text-gray-300 italic whitespace-pre-wrap">{entry.selfCompassion}</p>
                  </div>
                )}
                {entry.reflection && (
                  <div className="mb-2">
                    <span className="text-xs text-gray-500">Reflection:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.reflection}</p>
                  </div>
                )}
                {entry.notes && (
                  <div>
                    <span className="text-xs text-gray-500">Notes:</span>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.notes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
