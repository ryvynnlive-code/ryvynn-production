'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_WORTH_KEY = 'nxx-private-selfworth-encrypted';

interface SelfWorthEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltLikeSelfWorth: string;
  evidenceOfIntrinsicValue: string;
  selfWorthExperience: string;
  intensityOfSelfWorth: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheFeeling: string;
  barriersOrNotEnoughThoughts: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Worth & Intrinsic Value vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfWorthPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfWorthEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltLikeSelfWorth: '',
    evidenceOfIntrinsicValue: '',
    selfWorthExperience: '',
    intensityOfSelfWorth: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheFeeling: '',
    barriersOrNotEnoughThoughts: '',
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
        const raw = localStorage.getItem(SELF_WORTH_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfworth entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfWorthEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELF_WORTH_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.selfWorthExperience.trim() && !form.whatFeltLikeSelfWorth.trim()) {
      setMessage('Please add at least a title, self-worth experience, or what felt like self-worth.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfWorthEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltLikeSelfWorth: '',
        evidenceOfIntrinsicValue: '',
        selfWorthExperience: '',
        intensityOfSelfWorth: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheFeeling: '',
        barriersOrNotEnoughThoughts: '',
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

        <h1 className="text-3xl font-bold mb-2">Moments of Self-Worth & Intrinsic Value</h1>
        <p className="text-slate-400 mb-6">
          A private, device-only space to notice and honor moments when you felt your inherent worth — independent of achievement, approval, or external measure.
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
            <label className="block text-sm font-medium text-slate-300 mb-1">What felt like self-worth</label>
            <textarea
              name="whatFeltLikeSelfWorth"
              value={form.whatFeltLikeSelfWorth}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="The moment, quality, or recognition of your intrinsic value"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Evidence of intrinsic value</label>
            <textarea
              name="evidenceOfIntrinsicValue"
              value={form.evidenceOfIntrinsicValue}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What shows your worth exists independently of outcomes or others’ opinions?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of self-worth (1-10)</label>
              <input
                type="text"
                name="intensityOfSelfWorth"
                value={form.intensityOfSelfWorth}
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
            <label className="block text-sm font-medium text-slate-300 mb-1">Self-worth experience</label>
            <textarea
              name="selfWorthExperience"
              value={form.selfWorthExperience}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Describe the felt sense of worth or value"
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
            <label className="block text-sm font-medium text-slate-300 mb-1">Barriers or “not enough” thoughts</label>
            <textarea
              name="barriersOrNotEnoughThoughts"
              value={form.barriersOrNotEnoughThoughts}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What made it hard to feel your worth?"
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
              placeholder="A kind word to yourself"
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
                  {entry.whatFeltLikeSelfWorth && (
                    <p className="text-sm mt-2 text-slate-300"><span className="text-slate-500">What felt like self-worth: </span>{entry.whatFeltLikeSelfWorth}</p>
                  )}
                  {entry.selfWorthExperience && (
                    <p className="text-sm mt-1 text-slate-300"><span className="text-slate-500">Experience: </span>{entry.selfWorthExperience}</p>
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
