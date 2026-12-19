'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const WISEMIND_KEY = 'nxx-private-wisemind-encrypted';

interface WiseMindEntry {
  id: string;
  date: string;
  situationOrContext: string;
  emotionMind: string;
  reasonableMind: string;
  wiseMindSynthesis: string;
  intensityOfEmotion: string;
  actionFromWiseMind: string;
  outcome: string;
  whatHelpedAccessWiseMind: string;
  barriers: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Wise Mind vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateWiseMindPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<WiseMindEntry[]>([]);
  const [form, setForm] = useState({
    situationOrContext: '',
    emotionMind: '',
    reasonableMind: '',
    wiseMindSynthesis: '',
    intensityOfEmotion: '',
    actionFromWiseMind: '',
    outcome: '',
    whatHelpedAccessWiseMind: '',
    barriers: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(WISEMIND_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load Wise Mind entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(next: WiseMindEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(WISEMIND_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrContext.trim()) {
      setMessage('Please describe the situation or context.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: WiseMindEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...form,
    };
    const next = [entry, ...entries].slice(0, 100);
    await saveEntries(next);
    setEntries(next);
    setForm({
      situationOrContext: '',
      emotionMind: '',
      reasonableMind: '',
      wiseMindSynthesis: '',
      intensityOfEmotion: '',
      actionFromWiseMind: '',
      outcome: '',
      whatHelpedAccessWiseMind: '',
      barriers: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setEntries(next);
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
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Wise Mind Practice</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only practice for accessing Wise Mind — balancing Emotion Mind and Reasonable Mind.
            All data stays encrypted only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context *</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What is happening or what decision/emotion are you facing?"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotion Mind</label>
            <textarea
              value={form.emotionMind}
              onChange={(e) => setForm({ ...form, emotionMind: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What is Emotion Mind saying? Urges, intense feelings, all-or-nothing thoughts?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reasonable Mind</label>
            <textarea
              value={form.reasonableMind}
              onChange={(e) => setForm({ ...form, reasonableMind: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What are the facts? Logical analysis? Long-term consequences?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Wise Mind synthesis</label>
            <textarea
              value={form.wiseMindSynthesis}
              onChange={(e) => setForm({ ...form, wiseMindSynthesis: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What does Wise Mind say? Integration of both that feels true and effective?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotion intensity (1-10)</label>
              <input
                type="text"
                value={form.intensityOfEmotion}
                onChange={(e) => setForm({ ...form, intensityOfEmotion: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Action from Wise Mind</label>
              <input
                type="text"
                value={form.actionFromWiseMind}
                onChange={(e) => setForm({ ...form, actionFromWiseMind: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="What will you do?"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome</label>
            <textarea
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What happened when you acted from Wise Mind?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped access Wise Mind</label>
            <textarea
              value={form.whatHelpedAccessWiseMind}
              onChange={(e) => setForm({ ...form, whatHelpedAccessWiseMind: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Breathing, pause, walking, values reminder, etc.?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Barriers</label>
            <textarea
              value={form.barriers}
              onChange={(e) => setForm({ ...form, barriers: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What made it hard to find or stay in Wise Mind?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Kind message to yourself about this practice"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn? How can you access Wise Mind more easily next time?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional notes"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your practice stays only on this device.</p>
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
                <p className="text-sm mb-1"><span className="text-gray-400">Situation:</span> {entry.situationOrContext}</p>
                {entry.emotionMind && <p className="text-sm mb-1"><span className="text-gray-400">Emotion Mind:</span> {entry.emotionMind}</p>}
                {entry.reasonableMind && <p className="text-sm mb-1"><span className="text-gray-400">Reasonable Mind:</span> {entry.reasonableMind}</p>}
                {entry.wiseMindSynthesis && <p className="text-sm mb-1"><span className="text-gray-400">Wise Mind:</span> {entry.wiseMindSynthesis}</p>}
                {entry.intensityOfEmotion && <p className="text-sm mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityOfEmotion}</p>}
                {entry.actionFromWiseMind && <p className="text-sm mb-1"><span className="text-gray-400">Action:</span> {entry.actionFromWiseMind}</p>}
                {entry.outcome && <p className="text-sm mb-1"><span className="text-gray-400">Outcome:</span> {entry.outcome}</p>}
                {entry.whatHelpedAccessWiseMind && <p className="text-sm mb-1"><span className="text-gray-400">Helped access:</span> {entry.whatHelpedAccessWiseMind}</p>}
                {entry.barriers && <p className="text-sm mb-1"><span className="text-gray-400">Barriers:</span> {entry.barriers}</p>}
                {entry.selfCompassionNote && <p className="text-sm mb-1"><span className="text-gray-400">Compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm mb-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm"><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
