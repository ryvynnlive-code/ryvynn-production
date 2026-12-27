'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_RESPECT_KEY = 'nxx-private-selfrespect-encrypted';

interface SelfRespectEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIRespectedInMyself: string;
  needsOrBoundariesHonored: string;
  selfRespectExperience: string;
  intensityOfRespect: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheFeeling: string;
  resistanceOrBarriers: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Respect & Honoring Your Dignity vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfRespectPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfRespectEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIRespectedInMyself: '',
    needsOrBoundariesHonored: '',
    selfRespectExperience: '',
    intensityOfRespect: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheFeeling: '',
    resistanceOrBarriers: '',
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
        const raw = localStorage.getItem(SELF_RESPECT_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfrespect entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfRespectEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELF_RESPECT_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.selfRespectExperience.trim() && !form.whatIRespectedInMyself.trim()) {
      setMessage('Please add at least a title, respect experience, or what you respected in yourself.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfRespectEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatIRespectedInMyself: '',
        needsOrBoundariesHonored: '',
        selfRespectExperience: '',
        intensityOfRespect: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheFeeling: '',
        resistanceOrBarriers: '',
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

        <h1 className="text-3xl font-bold mb-2">Moments of Self-Respect & Honoring Your Dignity</h1>
        <p className="text-slate-400 mb-6">
          A private, device-only space to notice and honor moments when you respected yourself, honored your needs, boundaries, or dignity, and treated yourself with the regard you deserve.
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
            <label className="block text-sm font-medium text-slate-300 mb-1">What I respected in myself</label>
            <textarea
              name="whatIRespectedInMyself"
              value={form.whatIRespectedInMyself}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What quality, action, need, or boundary you respected in yourself"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Needs or boundaries honored</label>
            <textarea
              name="needsOrBoundariesHonored"
              value={form.needsOrBoundariesHonored}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Which needs, boundaries, or aspects of your dignity you honored"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of respect (1-10)</label>
              <input
                type="text"
                name="intensityOfRespect"
                value={form.intensityOfRespect}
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
            <label className="block text-sm font-medium text-slate-300 mb-1">Self-respect experience</label>
            <textarea
              name="selfRespectExperience"
              value={form.selfRespectExperience}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Describe the felt sense of respecting and honoring yourself"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">What supported the respect</label>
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
              name="resistanceOrBarriers"
              value={form.resistanceOrBarriers}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What made it hard to offer yourself respect?"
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
              placeholder="What does this teach you about self-respect?"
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
                  {entry.whatIRespectedInMyself && <p className="text-sm text-slate-300 mb-1"><span className="text-slate-500">What I respected in myself:</span> {entry.whatIRespectedInMyself}</p>}
                  {entry.selfRespectExperience && <p className="text-sm text-slate-300 mb-1"><span className="text-slate-500">Experience:</span> {entry.selfRespectExperience}</p>}
                  {entry.intensityOfRespect && <p className="text-sm text-slate-400">Intensity: {entry.intensityOfRespect}/10</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
