'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const NARRATIVE_KEY = 'nxx-private-narrative-encrypted';

interface NarrativeEntry {
  id: string;
  date: string;
  title: string;
  originalEventOrStory: string;
  automaticNarrative: string;
  emotionsEvoked: string;
  evidenceOfStrengthOrAgency: string;
  compassionateRewrittenNarrative: string;
  meaningOrLesson: string;
  howItServesMeNow: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Narrative & Story Rewriting vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateNarrativePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<NarrativeEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    originalEventOrStory: '',
    automaticNarrative: '',
    emotionsEvoked: '',
    evidenceOfStrengthOrAgency: '',
    compassionateRewrittenNarrative: '',
    meaningOrLesson: '',
    howItServesMeNow: '',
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
        const stored = localStorage.getItem(NARRATIVE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          setEntries(JSON.parse(decrypted));
        }
      } catch (err) {
        console.error('Decrypt failed', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: NarrativeEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(NARRATIVE_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setMessage('Please give this entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: NarrativeEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      title: '',
      originalEventOrStory: '',
      automaticNarrative: '',
      emotionsEvoked: '',
      evidenceOfStrengthOrAgency: '',
      compassionateRewrittenNarrative: '',
      meaningOrLesson: '',
      howItServesMeNow: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Narrative & Story Rewriting</h1>
          <p className="text-gray-400 text-sm">
            Private space to examine automatic stories, discover strength and agency, and rewrite experiences with compassion and meaning. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Brief private label for this story or experience"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Original event or story</label>
            <textarea
              value={form.originalEventOrStory}
              onChange={(e) => setForm({ ...form, originalEventOrStory: e.target.value })}
              placeholder="Describe the experience or the story as it has been held."
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Automatic narrative</label>
            <textarea
              value={form.automaticNarrative}
              onChange={(e) => setForm({ ...form, automaticNarrative: e.target.value })}
              placeholder="The story your mind tells automatically about this."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions evoked</label>
            <textarea
              value={form.emotionsEvoked}
              onChange={(e) => setForm({ ...form, emotionsEvoked: e.target.value })}
              placeholder="Feelings that arise with this narrative."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence of strength or agency</label>
            <textarea
              value={form.evidenceOfStrengthOrAgency}
              onChange={(e) => setForm({ ...form, evidenceOfStrengthOrAgency: e.target.value })}
              placeholder="Moments of choice, resilience, or resourcefulness (even small ones)."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate rewritten narrative</label>
            <textarea
              value={form.compassionateRewrittenNarrative}
              onChange={(e) => setForm({ ...form, compassionateRewrittenNarrative: e.target.value })}
              placeholder="A gentler, more accurate, or more empowered way to hold this story."
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Meaning or lesson</label>
            <textarea
              value={form.meaningOrLesson}
              onChange={(e) => setForm({ ...form, meaningOrLesson: e.target.value })}
              placeholder="Any meaning, growth, or insight that has emerged."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How it serves me now</label>
            <textarea
              value={form.howItServesMeNow}
              onChange={(e) => setForm({ ...form, howItServesMeNow: e.target.value })}
              placeholder="Ways this rewritten story supports your present or future."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="Anything else you notice after writing."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Private notes."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately'}
          </button>
          {message && <p className="text-sm text-center text-gray-300">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your stories stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-sm"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <h3 className="font-medium text-white mb-3">{entry.title}</h3>
                {entry.originalEventOrStory && (
                  <div className="mb-2">
                    <p className="text-xs text-gray-500">Original</p>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.originalEventOrStory}</p>
                  </div>
                )}
                {entry.automaticNarrative && (
                  <div className="mb-2">
                    <p className="text-xs text-gray-500">Automatic narrative</p>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.automaticNarrative}</p>
                  </div>
                )}
                {entry.compassionateRewrittenNarrative && (
                  <div className="mb-2">
                    <p className="text-xs text-gray-500">Rewritten narrative</p>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.compassionateRewrittenNarrative}</p>
                  </div>
                )}
                {entry.meaningOrLesson && (
                  <div className="mb-2">
                    <p className="text-xs text-gray-500">Meaning / lesson</p>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.meaningOrLesson}</p>
                  </div>
                )}
                {entry.notes && (
                  <div>
                    <p className="text-xs text-gray-500">Notes</p>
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
