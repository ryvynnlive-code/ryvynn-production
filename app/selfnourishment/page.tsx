'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_NOURISHMENT_KEY = 'nxx-private-selfnourishment-encrypted';

interface SelfNourishmentEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatFeltDepletedOrEmpty: string;
  howINourishedMyself: string;
  typeOfNourishment: string;
  intensityOfDepletionBeforeAfter: string;
  whatHelpedReceiveNourishment: string;
  barriersOrGuilt: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrReplenishment: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Nourishment & Filling My Cup vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfNourishmentPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfNourishmentEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatFeltDepletedOrEmpty: '',
    howINourishedMyself: '',
    typeOfNourishment: '',
    intensityOfDepletionBeforeAfter: '',
    whatHelpedReceiveNourishment: '',
    barriersOrGuilt: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrReplenishment: '',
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
        const raw = localStorage.getItem(SELF_NOURISHMENT_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfnourishment entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required to save privately on this device.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: SelfNourishmentEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_NOURISHMENT_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatFeltDepletedOrEmpty: '',
        howINourishedMyself: '',
        typeOfNourishment: '',
        intensityOfDepletionBeforeAfter: '',
        whatHelpedReceiveNourishment: '',
        barriersOrGuilt: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrReplenishment: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Saved privately on this device only.');
    } catch (e) {
      console.error(e);
      setMessage('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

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

        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-2">
          Moments of Self-Nourishment & Filling My Cup
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice and honor the moments when you nourish yourself, replenish your energy, and fill your cup with care and kindness.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-6 mb-10">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of self-nourishment"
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
              placeholder="What was the situation or context?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What felt depleted or empty</label>
            <textarea
              name="whatFeltDepletedOrEmpty"
              value={form.whatFeltDepletedOrEmpty}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What felt depleted, empty, or in need of care?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I nourished myself</label>
            <textarea
              name="howINourishedMyself"
              value={form.howINourishedMyself}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you nourish, replenish, or care for yourself?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Type of nourishment</label>
            <input
              type="text"
              name="typeOfNourishment"
              value={form.typeOfNourishment}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="e.g., emotional, physical, spiritual, rest, connection, creativity"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Intensity of depletion before / after (1-10)</label>
              <input
                type="text"
                name="intensityOfDepletionBeforeAfter"
                value={form.intensityOfDepletionBeforeAfter}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="e.g., 8 → 3"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">What helped receive nourishment</label>
              <input
                type="text"
                name="whatHelpedReceiveNourishment"
                value={form.whatHelpedReceiveNourishment}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What supported you in receiving care?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or guilt</label>
            <textarea
              name="barriersOrGuilt"
              value={form.barriersOrGuilt}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any barriers, guilt, or resistance to receiving nourishment?"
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
            <label className="block text-sm text-gray-300 mb-1">After-effect or replenishment</label>
            <textarea
              name="afterEffectOrReplenishment"
              value={form.afterEffectOrReplenishment}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What shifted or replenished afterward?"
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
              placeholder="A kind note to yourself about this moment"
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
              placeholder="Any reflections on this experience of self-nourishment?"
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
                {entry.whatFeltDepletedOrEmpty && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Depleted:</span> {entry.whatFeltDepletedOrEmpty}</p>}
                {entry.howINourishedMyself && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Nourished:</span> {entry.howINourishedMyself}</p>}
                {entry.afterEffectOrReplenishment && <p className="text-sm text-gray-300"><span className="text-gray-500">After:</span> {entry.afterEffectOrReplenishment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
