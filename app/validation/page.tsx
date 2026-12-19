'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const VALIDATION_KEY = 'nxx-private-validation-encrypted';

interface ValidationEntry {
  id: string;
  date: string;
  situationOrContext: string;
  validatingSelfOrOther: string;
  emotionPresentAndIntensity: string;
  validationStatementUsed: string;
  howItLandedOrEffect: string;
  intensityBefore: string;
  intensityAfter: string;
  whatHelped: string;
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
      'Set a private passphrase for your encrypted Validation Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateValidationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ValidationEntry[]>([]);
  const [form, setForm] = useState({
    situationOrContext: '',
    validatingSelfOrOther: '',
    emotionPresentAndIntensity: '',
    validationStatementUsed: '',
    howItLandedOrEffect: '',
    intensityBefore: '',
    intensityAfter: '',
    whatHelped: '',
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
        const stored = localStorage.getItem(VALIDATION_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load Validation entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(next: ValidationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(VALIDATION_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrContext.trim()) {
      setMessage('Please describe the situation or context.');
      return;
    }
    setSaving(true);
    setMessage('');
    const entry: ValidationEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      ...form,
    };
    const next = [entry, ...entries].slice(0, 100);
    await saveEntries(next);
    setEntries(next);
    setForm({
      situationOrContext: '',
      validatingSelfOrOther: '',
      emotionPresentAndIntensity: '',
      validationStatementUsed: '',
      howItLandedOrEffect: '',
      intensityBefore: '',
      intensityAfter: '',
      whatHelped: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Validation Practice</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only practice for self-validation and validating others. A core skill for emotional regulation and connection.
            All data stays encrypted only on this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What was happening? Where were you?"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Validating self, other, or both</label>
            <input
              type="text"
              value={form.validatingSelfOrOther}
              onChange={(e) => setForm({ ...form, validatingSelfOrOther: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Self, Partner, Friend, Inner critic"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotion present and intensity</label>
            <input
              type="text"
              value={form.emotionPresentAndIntensity}
              onChange={(e) => setForm({ ...form, emotionPresentAndIntensity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g. Shame 7/10, Sadness 5/10"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Validation statement used</label>
            <textarea
              value={form.validationStatementUsed}
              onChange={(e) => setForm({ ...form, validationStatementUsed: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you say or think that validated the emotion/experience?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">How it landed or effect</label>
            <textarea
              value={form.howItLandedOrEffect}
              onChange={(e) => setForm({ ...form, howItLandedOrEffect: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What changed? What did you notice in body, mind, or relationship?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="7"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="4"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Tone, timing, specific words, body language, etc."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Barriers or difficulties</label>
            <textarea
              value={form.barriers}
              onChange={(e) => setForm({ ...form, barriers: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What made it hard?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Kind acknowledgment of your effort."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn? How was this helpful?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional notes."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-2.5 rounded-lg hover:opacity-90 transition disabled:opacity-50"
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
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-gray-500">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-sm text-white font-medium mb-1">{entry.situationOrContext}</p>
                {entry.validatingSelfOrOther && <p className="text-xs text-gray-400">Target: {entry.validatingSelfOrOther}</p>}
                {entry.emotionPresentAndIntensity && <p className="text-xs text-gray-400">Emotion: {entry.emotionPresentAndIntensity}</p>}
                {entry.intensityBefore && entry.intensityAfter && (
                  <p className="text-xs text-gray-400">Intensity: {entry.intensityBefore} → {entry.intensityAfter}</p>
                )}
                {entry.validationStatementUsed && <p className="text-xs text-gray-300 mt-1">Statement: {entry.validationStatementUsed}</p>}
                {entry.reflection && <p className="text-xs text-gray-400 mt-1 italic">{entry.reflection}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
