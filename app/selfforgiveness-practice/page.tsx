'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_FORGIVENESS_KEY = 'nxx-private-selfforgiveness-practice-encrypted';

interface SelfForgivenessEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIAmForgivingMyselfFor: string;
  selfBlameOrHarshNarrative: string;
  intensityOfShameOrGuilt: string;
  compassionatePerspective: string;
  whatINeedToHearOrOfferMyself: string;
  stepsTowardRelease: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrRelief: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Forgiveness & Releasing Self-Blame vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfForgivenessPracticePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfForgivenessEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIAmForgivingMyselfFor: '',
    selfBlameOrHarshNarrative: '',
    intensityOfShameOrGuilt: '',
    compassionatePerspective: '',
    whatINeedToHearOrOfferMyself: '',
    stepsTowardRelease: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrRelief: '',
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
        const raw = localStorage.getItem(SELF_FORGIVENESS_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load self-forgiveness entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required to save privately.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: SelfForgivenessEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 90);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_FORGIVENESS_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatIAmForgivingMyselfFor: '',
        selfBlameOrHarshNarrative: '',
        intensityOfShameOrGuilt: '',
        compassionatePerspective: '',
        whatINeedToHearOrOfferMyself: '',
        stepsTowardRelease: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrRelief: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Saved privately on this device. Nothing left the browser.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-cyan-400 hover:text-cyan-300 text-sm">
            ← Back to Sanctuary
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Moments of Self-Forgiveness & Releasing Self-Blame
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to practice releasing harsh self-judgment and offering yourself the same compassion you would give a friend. Nothing is stored on any server.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 mb-12 bg-gray-950/30 border border-gray-800 rounded-xl p-6">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Situation or context</label>
            <textarea
              name="situationOrContext"
              value={form.situationOrContext}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What happened or what is the context?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I am forgiving myself for</label>
            <textarea
              name="whatIAmForgivingMyselfFor"
              value={form.whatIAmForgivingMyselfFor}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="The action, choice, or perceived failure"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Self-blame or harsh narrative</label>
            <textarea
              name="selfBlameOrHarshNarrative"
              value={form.selfBlameOrHarshNarrative}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="The story I have been telling myself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of shame or guilt (1–10)</label>
            <input
              type="text"
              name="intensityOfShameOrGuilt"
              value={form.intensityOfShameOrGuilt}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="e.g. 7/10"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Compassionate perspective</label>
            <textarea
              name="compassionatePerspective"
              value={form.compassionatePerspective}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How would I speak to a friend in this situation? What context or humanity was present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I need to hear or offer myself</label>
            <textarea
              name="whatINeedToHearOrOfferMyself"
              value={form.whatINeedToHearOrOfferMyself}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="The words of forgiveness or understanding"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Steps toward release</label>
            <textarea
              name="stepsTowardRelease"
              value={form.stepsTowardRelease}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any ritual, letter, or action that supports letting go"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Body sensations</label>
            <textarea
              name="bodySensations"
              value={form.bodySensations}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did you notice in your body?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Emotions present</label>
            <textarea
              name="emotionsPresent"
              value={form.emotionsPresent}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or relief</label>
            <textarea
              name="afterEffectOrRelief"
              value={form.afterEffectOrRelief}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What shifted or softened afterward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Self-compassion note</label>
            <textarea
              name="selfCompassionNote"
              value={form.selfCompassionNote}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A kind note to yourself about this practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any reflections on practicing self-forgiveness?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>

          {message && <p className="text-center text-sm text-cyan-300">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-200">Your private moments</h2>
            {entries.map((entry) => (
              <div key={entry.id} className="border border-gray-800 rounded-lg p-4 bg-gray-950/50">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-cyan-300">{entry.title || 'Untitled moment'}</h3>
                  <span className="text-xs text-gray-500">{entry.date}</span>
                </div>
                {entry.situationOrContext && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Context:</span> {entry.situationOrContext}</p>}
                {entry.whatIAmForgivingMyselfFor && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Forgiving:</span> {entry.whatIAmForgivingMyselfFor}</p>}
                {entry.compassionatePerspective && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Compassionate view:</span> {entry.compassionatePerspective}</p>}
                {entry.afterEffectOrRelief && <p className="text-sm text-gray-300"><span className="text-gray-500">After:</span> {entry.afterEffectOrRelief}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
