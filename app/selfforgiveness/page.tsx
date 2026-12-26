'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELFFORGIVENESS_KEY = 'nxx-private-selfforgiveness-encrypted';

interface SelfForgivenessEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIAmForgivingMyselfFor: string;
  intensityOfSelfBlameOrShame: string;
  bodySensations: string;
  emotionsPresent: string;
  evidenceOfGrowthOrLearning: string;
  compassionateReframe: string;
  whatIAmReleasing: string;
  selfForgivenessExperience: string;
  intensityOfForgiveness: string;
  whatSupportedTheForgiveness: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Forgiveness & Release vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfForgivenessPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfForgivenessEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIAmForgivingMyselfFor: '',
    intensityOfSelfBlameOrShame: '',
    bodySensations: '',
    emotionsPresent: '',
    evidenceOfGrowthOrLearning: '',
    compassionateReframe: '',
    whatIAmReleasing: '',
    selfForgivenessExperience: '',
    intensityOfForgiveness: '',
    whatSupportedTheForgiveness: '',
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
        const raw = localStorage.getItem(SELFFORGIVENESS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfforgiveness entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfForgivenessEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELFFORGIVENESS_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.selfForgivenessExperience.trim() && !form.whatIAmForgivingMyselfFor.trim()) {
      setMessage('Please add at least a title, self-forgiveness experience, or what you are forgiving yourself for.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfForgivenessEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatIAmForgivingMyselfFor: '',
        intensityOfSelfBlameOrShame: '',
        bodySensations: '',
        emotionsPresent: '',
        evidenceOfGrowthOrLearning: '',
        compassionateReframe: '',
        whatIAmReleasing: '',
        selfForgivenessExperience: '',
        intensityOfForgiveness: '',
        whatSupportedTheForgiveness: '',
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
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <p>Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black text-slate-100">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <PrivacyAssurance />
        <div className="mb-6">
          <Link href="/dashboard" className="text-cyan-400 hover:text-cyan-300 text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">
            Moments of Self-Forgiveness & Release
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            Private, device-only space to notice, offer, and strengthen self-forgiveness. Nothing leaves this device.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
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
            <label className="block text-sm font-medium text-slate-300 mb-1">What I am forgiving myself for</label>
            <textarea
              name="whatIAmForgivingMyselfFor"
              value={form.whatIAmForgivingMyselfFor}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="The action, thought, or experience you are offering forgiveness toward"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of self-blame or shame (1-10)</label>
              <input
                type="text"
                name="intensityOfSelfBlameOrShame"
                value={form.intensityOfSelfBlameOrShame}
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
            <label className="block text-sm font-medium text-slate-300 mb-1">Evidence of growth or learning</label>
            <textarea
              name="evidenceOfGrowthOrLearning"
              value={form.evidenceOfGrowthOrLearning}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What have you learned or how have you grown from this?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Compassionate reframe</label>
            <textarea
              name="compassionateReframe"
              value={form.compassionateReframe}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="A kinder way to hold this experience"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">What I am releasing</label>
            <textarea
              name="whatIAmReleasing"
              value={form.whatIAmReleasing}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Blame, shame, self-judgment, or other weight you are setting down"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Self-forgiveness experience</label>
            <textarea
              name="selfForgivenessExperience"
              value={form.selfForgivenessExperience}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="How did you offer or experience self-forgiveness in this moment?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of forgiveness (1-10)</label>
              <input
                type="text"
                name="intensityOfForgiveness"
                value={form.intensityOfForgiveness}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">What supported the forgiveness</label>
              <input
                type="text"
                name="whatSupportedTheForgiveness"
                value={form.whatSupportedTheForgiveness}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                placeholder="Practice, insight, support, or condition that helped"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">After-effect or insight</label>
            <textarea
              name="afterEffectOrInsight"
              value={form.afterEffectOrInsight}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What shifted or became clearer?"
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
              placeholder="A kind note to yourself"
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
              placeholder="Any further reflection"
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
          {message && <p className="text-sm text-center text-cyan-300">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-4">Your private entries</h2>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-medium text-cyan-200">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-slate-500">{entry.date}</span>
                  </div>
                  {entry.whatIAmForgivingMyselfFor && (
                    <p className="text-sm mt-2 text-slate-300"><span className="text-slate-500">Forgiving: </span>{entry.whatIAmForgivingMyselfFor}</p>
                  )}
                  {entry.selfForgivenessExperience && (
                    <p className="text-sm mt-1 text-slate-300"><span className="text-slate-500">Experience: </span>{entry.selfForgivenessExperience}</p>
                  )}
                  {entry.afterEffectOrInsight && (
                    <p className="text-sm mt-1 text-slate-400">{entry.afterEffectOrInsight}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
