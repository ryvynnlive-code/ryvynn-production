'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_KINDNESS_KEY = 'nxx-private-self-kindness-encrypted';

interface SelfKindnessEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  unkindThoughtOrBehavior: string;
  kindAlternative: string;
  whatIWouldSayToAFriend: string;
  bodySensations: string;
  intensityBefore: string;
  intensityAfter: string;
  whatHelped: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Kindness Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfKindnessPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfKindnessEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    unkindThoughtOrBehavior: '',
    kindAlternative: '',
    whatIWouldSayToAFriend: '',
    bodySensations: '',
    intensityBefore: '',
    intensityAfter: '',
    whatHelped: '',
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
      if (!user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const raw = localStorage.getItem(SELF_KINDNESS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load self-kindness entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfKindnessEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELF_KINDNESS_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfKindnessEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrTrigger: '',
        unkindThoughtOrBehavior: '',
        kindAlternative: '',
        whatIWouldSayToAFriend: '',
        bodySensations: '',
        intensityBefore: '',
        intensityAfter: '',
        whatHelped: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Entry saved privately on this device only.');
    } catch (err) {
      setMessage('Unable to save. Please check your passphrase and try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this private entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setMessage('Entry deleted.');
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
          <h1 className="text-3xl font-bold mt-2">Self-Kindness Practice</h1>
          <p className="text-gray-400 mt-1">
            Practice responding to yourself with kindness instead of criticism. Log moments of self-kindness. Everything stays encrypted only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., After criticizing myself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What happened that brought up self-criticism?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Unkind Thought or Behavior Toward Self</label>
            <textarea
              value={form.unkindThoughtOrBehavior}
              onChange={(e) => setForm({ ...form, unkindThoughtOrBehavior: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The harsh thought, judgment, or action toward yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Kind Alternative</label>
            <textarea
              value={form.kindAlternative}
              onChange={(e) => setForm({ ...form, kindAlternative: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kinder, more understanding way to respond to yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I Would Say to a Friend</label>
            <textarea
              value={form.whatIWouldSayToAFriend}
              onChange={(e) => setForm({ ...form, whatIWouldSayToAFriend: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="If a close friend were in this situation, what would you say to them?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Tightness, warmth, ease, etc."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity Before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity After (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What supported the shift toward kindness?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you notice?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Self-Kindness Practice'}
          </button>
        </form>

        <div className="space-y-4 mt-10">
          <h2 className="text-xl font-semibold">Your Private Self-Kindness Practices</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Everything stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Self-Kindness Practice'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrTrigger && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Trigger:</span> {entry.situationOrTrigger}</p>
                )}
                {entry.unkindThoughtOrBehavior && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Unkind:</span> {entry.unkindThoughtOrBehavior}</p>
                )}
                {entry.kindAlternative && (
                  <p className="text-sm text-gray-300 mb-1 whitespace-pre-wrap"><span className="text-gray-500">Kind alternative:</span> {entry.kindAlternative}</p>
                )}
                {entry.whatIWouldSayToAFriend && (
                  <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">To a friend:</span> {entry.whatIWouldSayToAFriend}</p>
                )}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="text-sm text-gray-300 mb-1">
                    <span className="text-gray-500">Intensity:</span> {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}
                  </p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-300 mt-2"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
