'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COMPASSION_BREAK_KEY = 'nxx-private-compassion-break-encrypted';

interface CompassionBreakEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  mindfulnessOfSuffering: string;
  commonHumanity: string;
  selfKindnessPhrase: string;
  intensityBefore: string;
  intensityAfter: string;
  bodyResponse: string;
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
      'Set a private passphrase for your encrypted Self-Compassion Break Practice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCompassionBreakPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CompassionBreakEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    mindfulnessOfSuffering: '',
    commonHumanity: '',
    selfKindnessPhrase: '',
    intensityBefore: '',
    intensityAfter: '',
    bodyResponse: '',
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
        const raw = localStorage.getItem(COMPASSION_BREAK_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load compassion break entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: CompassionBreakEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(COMPASSION_BREAK_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: CompassionBreakEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrTrigger: '',
        mindfulnessOfSuffering: '',
        commonHumanity: '',
        selfKindnessPhrase: '',
        intensityBefore: '',
        intensityAfter: '',
        bodyResponse: '',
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

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-purple mx-auto mb-4"></div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Self-Compassion Break</h1>
          <p className="text-gray-400">
            Private device-only practice space for Kristin Neff–inspired self-compassion breaks: mindfulness of suffering, common humanity, and self-kindness.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white"
              placeholder="e.g., After difficult conversation"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Situation or Trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-24"
              placeholder="What happened? What was the moment of difficulty or pain?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mindfulness of Suffering</label>
            <textarea
              value={form.mindfulnessOfSuffering}
              onChange={(e) => setForm({ ...form, mindfulnessOfSuffering: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-20"
              placeholder="This is a moment of suffering. This hurts. I am feeling..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Common Humanity</label>
            <textarea
              value={form.commonHumanity}
              onChange={(e) => setForm({ ...form, commonHumanity: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-20"
              placeholder="Suffering is part of life. Others feel this way too. I am not alone..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Self-Kindness Phrase</label>
            <textarea
              value={form.selfKindnessPhrase}
              onChange={(e) => setForm({ ...form, selfKindnessPhrase: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-20"
              placeholder="May I be kind to myself. May I give myself the compassion I need..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Intensity Before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Intensity After (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Body Response</label>
            <textarea
              value={form.bodyResponse}
              onChange={(e) => setForm({ ...form, bodyResponse: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-16"
              placeholder="What did you notice in your body?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-16"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-16"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white h-16"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-3 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Entry Privately'}
          </button>

          {message && <p className="text-sm text-center text-gray-300">{message}</p>}
        </form>

        <div>
          <h2 className="text-2xl font-bold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Your practice stays only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">{entry.title || 'Untitled'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.situationOrTrigger && (
                    <p className="text-sm text-gray-300 mb-2"><strong>Situation:</strong> {entry.situationOrTrigger}</p>
                  )}
                  {entry.selfKindnessPhrase && (
                    <p className="text-sm text-gray-300 mb-2"><strong>Kindness:</strong> {entry.selfKindnessPhrase}</p>
                  )}
                  {entry.intensityBefore && entry.intensityAfter && (
                    <p className="text-sm text-gray-400">Intensity: {entry.intensityBefore} → {entry.intensityAfter}</p>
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
