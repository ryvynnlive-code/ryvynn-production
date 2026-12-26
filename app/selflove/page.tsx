'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_LOVE_KEY = 'nxx-private-selflove-encrypted';

interface SelfLoveEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltLikeSelfLove: string;
  howINurturedMyself: string;
  selfLoveExperience: string;
  intensityOfSelfLove: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheFeeling: string;
  barriersOrSelfCriticism: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Love & Nurturing Care vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfLovePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfLoveEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltLikeSelfLove: '',
    howINurturedMyself: '',
    selfLoveExperience: '',
    intensityOfSelfLove: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheFeeling: '',
    barriersOrSelfCriticism: '',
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
        const raw = localStorage.getItem(SELF_LOVE_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selflove entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfLoveEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELF_LOVE_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.selfLoveExperience.trim() && !form.whatFeltLikeSelfLove.trim()) {
      setMessage('Please add at least a title, self-love experience, or what felt like self-love.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfLoveEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltLikeSelfLove: '',
        howINurturedMyself: '',
        selfLoveExperience: '',
        intensityOfSelfLove: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheFeeling: '',
        barriersOrSelfCriticism: '',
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

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p>Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-cyan-400 hover:text-cyan-300 text-sm">
            ← Back to Sanctuary
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2">Moments of Self-Love & Nurturing Care</h1>
        <p className="text-slate-400 mb-6">
          A private, device-only space to notice and honor moments when you offered yourself love, kindness, or nurturing care — no matter how small.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 bg-slate-900/50 border border-slate-800 rounded-xl p-6 mt-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="A short name for this moment"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Situation or context</label>
            <textarea
              name="situationOrContext"
              value={form.situationOrContext}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What was happening?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">What felt like self-love</label>
            <textarea
              name="whatFeltLikeSelfLove"
              value={form.whatFeltLikeSelfLove}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="The moment, action, or recognition of offering yourself love"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">How I nurtured myself</label>
            <textarea
              name="howINurturedMyself"
              value={form.howINurturedMyself}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Specific care, rest, boundary, or kindness you gave yourself"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of self-love (1-10)</label>
              <input
                type="text"
                name="intensityOfSelfLove"
                value={form.intensityOfSelfLove}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Body sensations</label>
              <input
                type="text"
                name="bodySensations"
                value={form.bodySensations}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                placeholder="Where and how did you feel it?"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Emotions present</label>
            <input
              type="text"
              name="emotionsPresent"
              value={form.emotionsPresent}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What emotions were here?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Self-love experience</label>
            <textarea
              name="selfLoveExperience"
              value={form.selfLoveExperience}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Describe the felt sense of self-love or nurturing care"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">What supported the feeling</label>
            <textarea
              name="whatSupportedTheFeeling"
              value={form.whatSupportedTheFeeling}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="People, practices, reminders, or conditions that helped"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Barriers or self-criticism</label>
            <textarea
              name="barriersOrSelfCriticism"
              value={form.barriersOrSelfCriticism}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What made it hard to offer yourself love?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">After-effect or insight</label>
            <textarea
              name="afterEffectOrInsight"
              value={form.afterEffectOrInsight}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What stayed with you or what you noticed afterward"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Self-compassion note</label>
            <textarea
              name="selfCompassionNote"
              value={form.selfCompassionNote}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="A kind note to yourself about this moment"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What does this teach you about self-love?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Anything else you want to keep private"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving...' : 'Save private entry'}
          </button>
          {message && <p className="text-sm text-center text-slate-300">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-4">Your private entries</h2>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-slate-500">{entry.date}</span>
                  </div>
                  {entry.whatFeltLikeSelfLove && <p className="text-sm text-slate-300 mb-1"><span className="text-slate-500">What felt like self-love:</span> {entry.whatFeltLikeSelfLove}</p>}
                  {entry.selfLoveExperience && <p className="text-sm text-slate-300 mb-1"><span className="text-slate-500">Experience:</span> {entry.selfLoveExperience}</p>}
                  {entry.intensityOfSelfLove && <p className="text-sm text-slate-400">Intensity: {entry.intensityOfSelfLove}/10</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
