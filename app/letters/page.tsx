'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const LETTERS_KEY = 'nxx-private-unsent-letters-encrypted';

interface UnsentLetter {
  id: string;
  date: string;
  recipientOrTo: string;
  purposeOrIntention: string;
  letterBody: string;
  emotionsWhileWriting: string;
  whatIAmReleasingOrClaiming: string;
  optionalNextStep: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Unsent Letters vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateUnsentLettersPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<UnsentLetter[]>([]);
  const [form, setForm] = useState({
    recipientOrTo: '',
    purposeOrIntention: '',
    letterBody: '',
    emotionsWhileWriting: '',
    whatIAmReleasingOrClaiming: '',
    optionalNextStep: '',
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
        const stored = localStorage.getItem(LETTERS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load unsent letters:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: UnsentLetter[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(LETTERS_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.letterBody.trim() || !form.recipientOrTo.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: UnsentLetter = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      recipientOrTo: '',
      purposeOrIntention: '',
      letterBody: '',
      emotionsWhileWriting: '',
      whatIAmReleasingOrClaiming: '',
      optionalNextStep: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Letter saved privately on this device. It will never be sent.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this unsent letter permanently from this device? This cannot be undone.')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (loading) {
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Unsent Letters</h1>
          <p className="text-gray-400 text-sm">
            A private space to write letters that will never be sent — to people, younger selves, situations, parts of yourself, or the future. For processing, release, and clarity only. Stored exclusively on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">To / Recipient</label>
            <input
              type="text"
              value={form.recipientOrTo}
              onChange={(e) => setForm({ ...form, recipientOrTo: e.target.value })}
              placeholder="e.g., Younger self, a person, a situation, a part of me, Future self"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Purpose or intention</label>
            <input
              type="text"
              value={form.purposeOrIntention}
              onChange={(e) => setForm({ ...form, purposeOrIntention: e.target.value })}
              placeholder="Why am I writing this letter? (release, clarity, gratitude, boundary, understanding...)"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Letter</label>
            <textarea
              value={form.letterBody}
              onChange={(e) => setForm({ ...form, letterBody: e.target.value })}
              placeholder="Write freely. This letter stays only here."
              rows={8}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions while / after writing</label>
            <textarea
              value={form.emotionsWhileWriting}
              onChange={(e) => setForm({ ...form, emotionsWhileWriting: e.target.value })}
              placeholder="What came up? What do you notice in your body or heart?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I am releasing or claiming</label>
            <textarea
              value={form.whatIAmReleasingOrClaiming}
              onChange={(e) => setForm({ ...form, whatIAmReleasingOrClaiming: e.target.value })}
              placeholder="What are you letting go of, or what truth or boundary are you affirming?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Optional next step or intention</label>
            <textarea
              value={form.optionalNextStep}
              onChange={(e) => setForm({ ...form, optionalNextStep: e.target.value })}
              placeholder="Anything gentle you might do for yourself after this, if it feels right."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="Any insights, shifts, or notes to yourself."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white hover:scale-[1.02] disabled:opacity-50 transition-all"
          >
            {saving ? 'Saving privately...' : 'Save Unsent Letter'}
          </button>
          {message && <p className="text-center text-sm text-ryvynn-cyan">{message}</p>}
        </form>

        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Your Private Letters ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No letters yet. Write one when it feels right. Nothing is ever sent.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                    <h3 className="font-semibold text-white mt-1">To: {entry.recipientOrTo}</h3>
                    {entry.purposeOrIntention && (
                      <p className="text-sm text-gray-400 mt-1">Intention: {entry.purposeOrIntention}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <div className="text-sm text-gray-200 whitespace-pre-wrap border-t border-gray-800 pt-3">
                  {entry.letterBody}
                </div>
                {entry.emotionsWhileWriting && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Emotions:</span> {entry.emotionsWhileWriting}</p>
                )}
                {entry.whatIAmReleasingOrClaiming && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Releasing / Claiming:</span> {entry.whatIAmReleasingOrClaiming}</p>
                )}
                {entry.optionalNextStep && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Next step:</span> {entry.optionalNextStep}</p>
                )}
                {entry.reflection && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
                )}
                {entry.notes && (
                  <p className="text-sm text-gray-400"><span className="text-gray-500">Notes:</span> {entry.notes}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
