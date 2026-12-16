'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELFTALK_KEY = 'nxx-private-selftalk-encrypted';

interface SelfTalkEntry {
  id: string;
  date: string;
  situationOrContext: string;
  automaticSelfTalk: string;
  voiceType: string;
  intensityOfImpact: string;
  emotionsTriggered: string;
  originOrEvidence: string;
  compassionateAlternative: string;
  whatHelpedShift: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Talk & Inner Dialogue vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfTalkPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfTalkEntry[]>([]);
  const [form, setForm] = useState({
    situationOrContext: '',
    automaticSelfTalk: '',
    voiceType: 'critic',
    intensityOfImpact: '5',
    emotionsTriggered: '',
    originOrEvidence: '',
    compassionateAlternative: '',
    whatHelpedShift: '',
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
        const stored = localStorage.getItem(SELFTALK_KEY);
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

  async function saveEntries(updated: SelfTalkEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(SELFTALK_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.automaticSelfTalk.trim()) {
      setMessage('Please note the self-talk you heard.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: SelfTalkEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      situationOrContext: '',
      automaticSelfTalk: '',
      voiceType: 'critic',
      intensityOfImpact: '5',
      emotionsTriggered: '',
      originOrEvidence: '',
      compassionateAlternative: '',
      whatHelpedShift: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Talk & Inner Dialogue</h1>
          <p className="text-gray-400 text-sm">
            Notice the voices inside. Capture automatic self-talk, explore its impact, and practice kinder alternatives — all stored only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <h2 className="font-semibold text-lg">New Entry</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              placeholder="What was happening when you noticed this self-talk?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Automatic self-talk *</label>
            <textarea
              value={form.automaticSelfTalk}
              onChange={(e) => setForm({ ...form, automaticSelfTalk: e.target.value })}
              placeholder="What did the inner voice say? Quote it as closely as you can."
              rows={3}
              required
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Voice type</label>
              <select
                value={form.voiceType}
                onChange={(e) => setForm({ ...form, voiceType: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              >
                <option value="critic">Inner Critic</option>
                <option value="protective">Protective / Worried</option>
                <option value="demanding">Demanding / Perfectionist</option>
                <option value="neutral">Neutral Observer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of impact (1–10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={form.intensityOfImpact}
                onChange={(e) => setForm({ ...form, intensityOfImpact: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions triggered</label>
            <input
              type="text"
              value={form.emotionsTriggered}
              onChange={(e) => setForm({ ...form, emotionsTriggered: e.target.value })}
              placeholder="Shame, anxiety, sadness, anger, numbness..."
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Origin or evidence</label>
            <textarea
              value={form.originOrEvidence}
              onChange={(e) => setForm({ ...form, originOrEvidence: e.target.value })}
              placeholder="Where might this voice have come from? Any evidence for or against it?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate alternative</label>
            <textarea
              value={form.compassionateAlternative}
              onChange={(e) => setForm({ ...form, compassionateAlternative: e.target.value })}
              placeholder="What would a kinder, wiser voice say instead?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped shift it</label>
            <textarea
              value={form.whatHelpedShift}
              onChange={(e) => setForm({ ...form, whatHelpedShift: e.target.value })}
              placeholder="Breath, grounding, naming it, talking to someone, self-compassion practice..."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="Any patterns you notice? What does this part need?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private here."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Privately'}
            </button>
          </div>
        </form>

        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No entries yet. This space is yours alone.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">
                      {entry.voiceType}
                    </span>
                    <span className="text-xs text-gray-500">Impact: {entry.intensityOfImpact}/10</span>
                  </div>
                  <h3 className="font-medium text-white mb-2 italic">“{entry.automaticSelfTalk}”</h3>
                  {entry.situationOrContext && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Context:</span> {entry.situationOrContext}
                    </p>
                  )}
                  {entry.emotionsTriggered && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Emotions:</span> {entry.emotionsTriggered}
                    </p>
                  )}
                  {entry.originOrEvidence && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Origin/Evidence:</span> {entry.originOrEvidence}
                    </p>
                  )}
                  {entry.compassionateAlternative && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Alternative:</span> {entry.compassionateAlternative}
                    </p>
                  )}
                  {entry.whatHelpedShift && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">What helped:</span> {entry.whatHelpedShift}
                    </p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Reflection:</span> {entry.reflection}
                    </p>
                  )}
                  {entry.notes && <p className="text-sm text-gray-400 mt-2 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
