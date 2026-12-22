'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const INNERCHILD_KEY = 'nxx-private-innerchild-encrypted';

interface InnerChildEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  innerChildMessageOrFeeling: string;
  ageOrOriginOfChild: string;
  emotionsOfChild: string;
  bodySensations: string;
  whatTheChildNeeds: string;
  protectiveOrAdaptiveFunction: string;
  adultCompassionateResponse: string;
  reparentingActionOrMessage: string;
  intensityBefore: string;
  intensityAfter: string;
  whatShifted: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Inner Child Dialogue vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateInnerChildPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<InnerChildEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    innerChildMessageOrFeeling: '',
    ageOrOriginOfChild: '',
    emotionsOfChild: '',
    bodySensations: '',
    whatTheChildNeeds: '',
    protectiveOrAdaptiveFunction: '',
    adultCompassionateResponse: '',
    reparentingActionOrMessage: '',
    intensityBefore: '',
    intensityAfter: '',
    whatShifted: '',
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
        const raw = localStorage.getItem(INNERCHILD_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load inner child entries', e);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, user]);

  async function saveEntries(next: InnerChildEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(INNERCHILD_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const newEntry: InnerChildEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      situationOrTrigger: '',
      innerChildMessageOrFeeling: '',
      ageOrOriginOfChild: '',
      emotionsOfChild: '',
      bodySensations: '',
      whatTheChildNeeds: '',
      protectiveOrAdaptiveFunction: '',
      adultCompassionateResponse: '',
      reparentingActionOrMessage: '',
      intensityBefore: '',
      intensityAfter: '',
      whatShifted: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Inner Child Dialogue entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this inner child entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Inner Child Dialogue vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold mt-2">Inner Child Dialogue & Reparenting</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private device-only space to notice the inner child, hear its message and needs, and practice compassionate reparenting responses — all stored only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-5 mb-8">
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this dialogue"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Situation or trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What brought this up?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Inner child message or feeling</label>
            <textarea
              value={form.innerChildMessageOrFeeling}
              onChange={(e) => setForm({ ...form, innerChildMessageOrFeeling: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What is the younger part saying or feeling?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Age or origin of the child (optional)</label>
            <input
              type="text"
              value={form.ageOrOriginOfChild}
              onChange={(e) => setForm({ ...form, ageOrOriginOfChild: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Approximate age or when this feeling began"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions of the child</label>
            <input
              type="text"
              value={form.emotionsOfChild}
              onChange={(e) => setForm({ ...form, emotionsOfChild: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Sad, scared, angry, lonely..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where and how do you feel this in your body?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What the child needs</label>
            <textarea
              value={form.whatTheChildNeeds}
              onChange={(e) => setForm({ ...form, whatTheChildNeeds: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Safety, comfort, understanding, play..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Protective or adaptive function</label>
            <textarea
              value={form.protectiveOrAdaptiveFunction}
              onChange={(e) => setForm({ ...form, protectiveOrAdaptiveFunction: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How did this response once help keep you safe?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Adult compassionate response</label>
            <textarea
              value={form.adultCompassionateResponse}
              onChange={(e) => setForm({ ...form, adultCompassionateResponse: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What would a wise, caring adult say to this part?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reparenting action or message</label>
            <textarea
              value={form.reparentingActionOrMessage}
              onChange={(e) => setForm({ ...form, reparentingActionOrMessage: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A specific action, boundary, or kind message you can offer"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
            <input
              type="text"
              value={form.intensityBefore}
              onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong was the feeling at the start?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
            <input
              type="text"
              value={form.intensityAfter}
              onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong is it now?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What shifted</label>
            <textarea
              value={form.whatShifted}
              onChange={(e) => setForm({ ...form, whatShifted: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What changed in body, emotion, or perspective?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you notice or learn?"
            />
          </div>

          <div className="mb-4">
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
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-lg font-medium mb-4">Your Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your reflections stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{entry.title || 'Untitled'}</p>
                      <p className="text-xs text-gray-500">{entry.date}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.innerChildMessageOrFeeling && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Child:</span> {entry.innerChildMessageOrFeeling}</p>
                  )}
                  {entry.adultCompassionateResponse && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Response:</span> {entry.adultCompassionateResponse}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>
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
