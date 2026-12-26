'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const HOPE_KEY = 'nxx-private-hope-moments-encrypted';

interface HopeEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltDifficultOrUncertain: string;
  whatInvitedHopeOrPossibility: string;
  hopeOrPossibilityExperience: string;
  intensityOfHope: string;
  bodySensations: string;
  emotionsPresent: string;
  evidenceOfPossibilityOrStrength: string;
  whatSupportedTheHope: string;
  whatYouEnvisionOrNextStep: string;
  afterEffectOrInsight: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Hope & Possibility vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateHopeMomentsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<HopeEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltDifficultOrUncertain: '',
    whatInvitedHopeOrPossibility: '',
    hopeOrPossibilityExperience: '',
    intensityOfHope: '',
    bodySensations: '',
    emotionsPresent: '',
    evidenceOfPossibilityOrStrength: '',
    whatSupportedTheHope: '',
    whatYouEnvisionOrNextStep: '',
    afterEffectOrInsight: '',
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
        const raw = localStorage.getItem(HOPE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load hope moments entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: HopeEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(HOPE_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.hopeOrPossibilityExperience.trim() && !form.whatInvitedHopeOrPossibility.trim()) {
      setMessage('Please add at least a title, hope experience, or what invited hope.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: HopeEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltDifficultOrUncertain: '',
        whatInvitedHopeOrPossibility: '',
        hopeOrPossibilityExperience: '',
        intensityOfHope: '',
        bodySensations: '',
        emotionsPresent: '',
        evidenceOfPossibilityOrStrength: '',
        whatSupportedTheHope: '',
        whatYouEnvisionOrNextStep: '',
        afterEffectOrInsight: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Private entry saved on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Permanently delete this private entry from this device? This cannot be undone.')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setMessage('Entry permanently deleted from this device.');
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
            ← Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Moments of Hope & Possibility</h1>
          <p className="text-gray-400">
            Private device-only space to notice, honor, and strengthen moments of hope, possibility, and forward-looking strength amid uncertainty.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-10 space-y-4">
          <h2 className="text-xl font-semibold mb-4">New Entry</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this moment of hope"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What was happening?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What felt difficult or uncertain</label>
            <textarea
              value={form.whatFeltDifficultOrUncertain}
              onChange={(e) => setForm({ ...form, whatFeltDifficultOrUncertain: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What made this moment challenging?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What invited hope or possibility</label>
            <textarea
              value={form.whatInvitedHopeOrPossibility}
              onChange={(e) => setForm({ ...form, whatInvitedHopeOrPossibility: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What opened a sense of hope or possibility?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Hope or possibility experience</label>
            <textarea
              value={form.hopeOrPossibilityExperience}
              onChange={(e) => setForm({ ...form, hopeOrPossibilityExperience: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Describe the experience of hope or possibility"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Intensity of hope (1–10)</label>
            <input
              type="text"
              value={form.intensityOfHope}
              onChange={(e) => setForm({ ...form, intensityOfHope: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How strong did the hope feel?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What did you notice in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotions present</label>
            <textarea
              value={form.emotionsPresent}
              onChange={(e) => setForm({ ...form, emotionsPresent: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence of possibility or strength</label>
            <textarea
              value={form.evidenceOfPossibilityOrStrength}
              onChange={(e) => setForm({ ...form, evidenceOfPossibilityOrStrength: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What evidence supported the sense of possibility?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What supported the hope</label>
            <textarea
              value={form.whatSupportedTheHope}
              onChange={(e) => setForm({ ...form, whatSupportedTheHope: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="People, practices, or resources that supported this?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What you envision or next step</label>
            <textarea
              value={form.whatYouEnvisionOrNextStep}
              onChange={(e) => setForm({ ...form, whatYouEnvisionOrNextStep: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A small next step or vision this opens"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">After-effect or insight</label>
            <textarea
              value={form.afterEffectOrInsight}
              onChange={(e) => setForm({ ...form, afterEffectOrInsight: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What stayed with you afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind note to yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Any further reflection"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan text-white font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Private Entry'}
          </button>

          {message && <p className="text-center text-sm text-ryvynn-cyan mt-2">{message}</p>}
        </form>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Your Moments of Hope</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Your first moment of hope will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-medium">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.hopeOrPossibilityExperience && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Experience:</span> {entry.hopeOrPossibilityExperience}</p>
                  )}
                  {entry.whatInvitedHopeOrPossibility && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Invited by:</span> {entry.whatInvitedHopeOrPossibility}</p>
                  )}
                  {entry.intensityOfHope && (
                    <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Intensity:</span> {entry.intensityOfHope}</p>
                  )}
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300 mt-2"
                  >
                    Delete permanently
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
