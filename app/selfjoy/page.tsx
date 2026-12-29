'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_JOY_KEY = 'nxx-private-selfjoy-encrypted';

interface SelfJoyEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatBroughtJoyOrDelight: string;
  howIAllowedOrWelcomedIt: string;
  bodySensations: string;
  emotionsPresent: string;
  intensityOfJoy: string;
  whatHelpedTheJoyGrow: string;
  barriersOrSelfConsciousness: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Joy & Delight in Being Me vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfJoyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfJoyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatBroughtJoyOrDelight: '',
    howIAllowedOrWelcomedIt: '',
    bodySensations: '',
    emotionsPresent: '',
    intensityOfJoy: '',
    whatHelpedTheJoyGrow: '',
    barriersOrSelfConsciousness: '',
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
        const raw = localStorage.getItem(SELF_JOY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfjoy entries', e);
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
      const newEntry: SelfJoyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_JOY_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatBroughtJoyOrDelight: '',
        howIAllowedOrWelcomedIt: '',
        bodySensations: '',
        emotionsPresent: '',
        intensityOfJoy: '',
        whatHelpedTheJoyGrow: '',
        barriersOrSelfConsciousness: '',
        afterEffectOrInsight: '',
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
          Moments of Self-Joy & Delight in Being Me
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice, welcome, and savor moments of joy, delight, and pleasure in simply being yourself. Nothing is stored on any server.
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-10">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title (optional)</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of joy"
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
              placeholder="What was happening when joy or delight arose?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What brought joy or delight</label>
            <textarea
              name="whatBroughtJoyOrDelight"
              value={form.whatBroughtJoyOrDelight}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What specifically brought a sense of joy, delight, or pleasure in being you?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I allowed or welcomed it</label>
            <textarea
              name="howIAllowedOrWelcomedIt"
              value={form.howIAllowedOrWelcomedIt}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you make space for or receive this joy?"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Body sensations</label>
              <input
                type="text"
                name="bodySensations"
                value={form.bodySensations}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What did you notice in your body?"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Emotions present</label>
              <input
                type="text"
                name="emotionsPresent"
                value={form.emotionsPresent}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
                placeholder="What feelings accompanied the joy?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of the joy (1–10)</label>
            <input
              type="text"
              name="intensityOfJoy"
              value={form.intensityOfJoy}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How fully did the joy or delight land?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped the joy grow</label>
            <textarea
              name="whatHelpedTheJoyGrow"
              value={form.whatHelpedTheJoyGrow}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported or amplified this sense of joy?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or self-consciousness</label>
            <textarea
              name="barriersOrSelfConsciousness"
              value={form.barriersOrSelfConsciousness}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it hard to fully receive or stay with the joy?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or insight</label>
            <textarea
              name="afterEffectOrInsight"
              value={form.afterEffectOrInsight}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What shifted or became clearer afterward?"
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
              placeholder="A kind word to yourself about allowing this joy"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Anything else you want to remember about this moment"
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
              placeholder="Optional additional notes"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition-all disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>

          {message && <p className="text-sm text-cyan-300 text-center">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-200">Your private entries</h2>
            {entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between text-gray-400 mb-1">
                  <span>{entry.date}</span>
                  {entry.title && <span className="text-cyan-300">{entry.title}</span>}
                </div>
                {entry.whatBroughtJoyOrDelight && (
                  <p className="text-gray-200 mb-1"><span className="text-gray-500">Joy: </span>{entry.whatBroughtJoyOrDelight}</p>
                )}
                {entry.howIAllowedOrWelcomedIt && (
                  <p className="text-gray-300">{entry.howIAllowedOrWelcomedIt}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
