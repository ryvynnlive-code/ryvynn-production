'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_REGULATION_KEY = 'nxx-private-selfregulation-encrypted';

interface SelfRegulationEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatActivatedOrDysregulated: string;
  nervousSystemStateBefore: string;
  bodySensationsBefore: string;
  emotionsPresent: string;
  intensityBefore: string;
  regulationPracticeOrSkillUsed: string;
  howIAppliedIt: string;
  whatHelpedReturnToBalance: string;
  barriersOrChallenges: string;
  bodySensationsAfter: string;
  intensityAfter: string;
  afterEffectOrSenseOfRegulation: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Regulation & Returning to Nervous System Balance vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfRegulationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfRegulationEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatActivatedOrDysregulated: '',
    nervousSystemStateBefore: '',
    bodySensationsBefore: '',
    emotionsPresent: '',
    intensityBefore: '',
    regulationPracticeOrSkillUsed: '',
    howIAppliedIt: '',
    whatHelpedReturnToBalance: '',
    barriersOrChallenges: '',
    bodySensationsAfter: '',
    intensityAfter: '',
    afterEffectOrSenseOfRegulation: '',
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
        const raw = localStorage.getItem(SELF_REGULATION_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfregulation entries', e);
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
      const newEntry: SelfRegulationEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_REGULATION_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatActivatedOrDysregulated: '',
        nervousSystemStateBefore: '',
        bodySensationsBefore: '',
        emotionsPresent: '',
        intensityBefore: '',
        regulationPracticeOrSkillUsed: '',
        howIAppliedIt: '',
        whatHelpedReturnToBalance: '',
        barriersOrChallenges: '',
        bodySensationsAfter: '',
        intensityAfter: '',
        afterEffectOrSenseOfRegulation: '',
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
            ← Back to Dashboard
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Moments of Self-Regulation
        </h1>
        <p className="text-gray-400 mb-2 text-sm">
          Returning to Nervous System Balance — private, device-only practice log
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 mb-12 bg-gray-900/40 border border-gray-800 rounded-xl p-6">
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
              placeholder="What was happening when you noticed the need to regulate?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What activated or dysregulated</label>
            <textarea
              name="whatActivatedOrDysregulated"
              value={form.whatActivatedOrDysregulated}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Trigger, thought, sensation, or event that shifted your state"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Nervous system state before</label>
            <input
              type="text"
              name="nervousSystemStateBefore"
              value={form.nervousSystemStateBefore}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="e.g. hyperaroused, hypoaroused, mixed, outside window"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Body sensations before</label>
            <textarea
              name="bodySensationsBefore"
              value={form.bodySensationsBefore}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Where and how you felt activation in the body"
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
              placeholder="Anxiety, overwhelm, numbness, irritability, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity before (1–10)</label>
            <input
              type="text"
              name="intensityBefore"
              value={form.intensityBefore}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How strong the activation felt"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Regulation practice or skill used</label>
            <input
              type="text"
              name="regulationPracticeOrSkillUsed"
              value={form.regulationPracticeOrSkillUsed}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Breathing, grounding, movement, cold water, orientation, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I applied it</label>
            <textarea
              name="howIAppliedIt"
              value={form.howIAppliedIt}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What you actually did and for how long"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped return to balance</label>
            <textarea
              name="whatHelpedReturnToBalance"
              value={form.whatHelpedReturnToBalance}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Specific elements that supported regulation"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or challenges</label>
            <textarea
              name="barriersOrChallenges"
              value={form.barriersOrChallenges}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it hard to regulate or stay with the practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Body sensations after</label>
            <textarea
              name="bodySensationsAfter"
              value={form.bodySensationsAfter}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How the body felt once regulation began to settle"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity after (1–10)</label>
            <input
              type="text"
              name="intensityAfter"
              value={form.intensityAfter}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How strong the activation felt afterward"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or sense of regulation</label>
            <textarea
              name="afterEffectOrSenseOfRegulation"
              value={form.afterEffectOrSenseOfRegulation}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Clarity, calm, groundedness, or other shift that remained"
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
              placeholder="Any further reflection on this moment of self-regulation"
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
              placeholder="Anything else you wish to record"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>

          {message && <p className="text-center text-sm text-cyan-300 mt-2">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-200">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of self-regulation will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.whatActivatedOrDysregulated && (
                    <p className="mb-1"><span className="text-gray-400">Activated by:</span> {entry.whatActivatedOrDysregulated}</p>
                  )}
                  {entry.regulationPracticeOrSkillUsed && (
                    <p className="mb-1"><span className="text-gray-400">Practice used:</span> {entry.regulationPracticeOrSkillUsed}</p>
                  )}
                  {entry.afterEffectOrSenseOfRegulation && (
                    <p className="mb-1"><span className="text-gray-400">After-effect:</span> {entry.afterEffectOrSenseOfRegulation}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-gray-300 mt-2">{entry.reflection}</p>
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
