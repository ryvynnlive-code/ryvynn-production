'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const BESTSELF_KEY = 'nxx-private-bestself-encrypted';

interface BestSelfEntry {
  id: string;
  date: string;
  title: string;
  timeframe: string;
  bestPossibleSelfDescription: string;
  valuesReflected: string;
  strengthsUsed: string;
  obstaclesAnticipated: string;
  smallStepsTowardIt: string;
  emotionsWhileWriting: string;
  hopeIntensityBefore: string;
  hopeIntensityAfter: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Best Possible Self vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateBestSelfPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<BestSelfEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    timeframe: '',
    bestPossibleSelfDescription: '',
    valuesReflected: '',
    strengthsUsed: '',
    obstaclesAnticipated: '',
    smallStepsTowardIt: '',
    emotionsWhileWriting: '',
    hopeIntensityBefore: '',
    hopeIntensityAfter: '',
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
        const encrypted = localStorage.getItem(BESTSELF_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load best self entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: BestSelfEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(BESTSELF_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.bestPossibleSelfDescription.trim() && !form.title.trim()) {
      setMessage('Please describe your best possible self or give the entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: BestSelfEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      timeframe: '',
      bestPossibleSelfDescription: '',
      valuesReflected: '',
      strengthsUsed: '',
      obstaclesAnticipated: '',
      smallStepsTowardIt: '',
      emotionsWhileWriting: '',
      hopeIntensityBefore: '',
      hopeIntensityAfter: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Best Possible Self entry saved privately on this device.');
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-purple mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-white">Best Possible Self</h1>
            <p className="text-gray-400 mt-1">Private device-only practice for envisioning and connecting with your best possible future self</p>
          </div>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g., One year from now, Career vision"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Timeframe</label>
              <input
                type="text"
                value={form.timeframe}
                onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g., 1 year, 5 years, this decade"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Best Possible Self Description</label>
            <textarea
              value={form.bestPossibleSelfDescription}
              onChange={(e) => setForm({ ...form, bestPossibleSelfDescription: e.target.value })}
              rows={4}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Write freely about a future in which you are living your best possible self — what are you doing, who are you with, how do you feel?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Values Reflected</label>
              <textarea
                value={form.valuesReflected}
                onChange={(e) => setForm({ ...form, valuesReflected: e.target.value })}
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="Which of your core values are alive in this vision?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Strengths Used</label>
              <textarea
                value={form.strengthsUsed}
                onChange={(e) => setForm({ ...form, strengthsUsed: e.target.value })}
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="What strengths, skills, or qualities are you using?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Obstacles Anticipated</label>
            <textarea
              value={form.obstaclesAnticipated}
              onChange={(e) => setForm({ ...form, obstaclesAnticipated: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What challenges or barriers might appear, and how might you meet them?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Small Steps Toward It</label>
            <textarea
              value={form.smallStepsTowardIt}
              onChange={(e) => setForm({ ...form, smallStepsTowardIt: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="One or two realistic next actions that move you in this direction"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions While Writing</label>
              <input
                type="text"
                value={form.emotionsWhileWriting}
                onChange={(e) => setForm({ ...form, emotionsWhileWriting: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="Hopeful, skeptical, warm..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Hope / Motivation Before (1-10)</label>
              <input
                type="text"
                value={form.hopeIntensityBefore}
                onChange={(e) => setForm({ ...form, hopeIntensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Hope / Motivation After (1-10)</label>
              <input
                type="text"
                value={form.hopeIntensityAfter}
                onChange={(e) => setForm({ ...form, hopeIntensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="1-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What stood out? What feels possible or meaningful now?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan text-white font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Entry Privately'}
          </button>
          {message && <p className="text-center text-sm text-ryvynn-cyan">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white">Saved Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries saved yet. Your first entry will appear here, encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || 'Best Possible Self'}</h3>
                    <p className="text-xs text-gray-500">{entry.date} {entry.timeframe && `· ${entry.timeframe}`}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.bestPossibleSelfDescription && <p className="text-sm text-gray-300"><span className="text-gray-500">Vision:</span> {entry.bestPossibleSelfDescription}</p>}
                {entry.valuesReflected && <p className="text-sm text-gray-300"><span className="text-gray-500">Values:</span> {entry.valuesReflected}</p>}
                {entry.strengthsUsed && <p className="text-sm text-gray-300"><span className="text-gray-500">Strengths:</span> {entry.strengthsUsed}</p>}
                {entry.obstaclesAnticipated && <p className="text-sm text-gray-300"><span className="text-gray-500">Obstacles:</span> {entry.obstaclesAnticipated}</p>}
                {entry.smallStepsTowardIt && <p className="text-sm text-gray-300"><span className="text-gray-500">Small steps:</span> {entry.smallStepsTowardIt}</p>}
                {entry.emotionsWhileWriting && <p className="text-sm text-gray-300"><span className="text-gray-500">Emotions while writing:</span> {entry.emotionsWhileWriting}</p>}
                {(entry.hopeIntensityBefore || entry.hopeIntensityAfter) && (
                  <p className="text-sm text-gray-300">
                    <span className="text-gray-500">Hope/motivation:</span> {entry.hopeIntensityBefore || '–'} → {entry.hopeIntensityAfter || '–'}
                  </p>
                )}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-gray-400 italic text-sm">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
