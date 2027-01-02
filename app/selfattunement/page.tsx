'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_ATTUNEMENT_KEY = 'nxx-private-selfattunement-encrypted';

interface SelfAttunementEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatInnerSignalOrNeedINoticed: string;
  howITunedInOrListened: string;
  bodySensationsOrSomaticCues: string;
  emotionsPresent: string;
  intensityOfSignalOrNeed: string;
  whatTheSignalSeemedToBeAskingFor: string;
  howIRespondedOrAttended: string;
  barriersOrDistractionFromListening: string;
  whatHelpedMeAttune: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Attunement & Gently Tuning Into My Inner Signals, Needs, and Body Wisdom vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfAttunementPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfAttunementEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatInnerSignalOrNeedINoticed: '',
    howITunedInOrListened: '',
    bodySensationsOrSomaticCues: '',
    emotionsPresent: '',
    intensityOfSignalOrNeed: '',
    whatTheSignalSeemedToBeAskingFor: '',
    howIRespondedOrAttended: '',
    barriersOrDistractionFromListening: '',
    whatHelpedMeAttune: '',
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
        const raw = localStorage.getItem(SELF_ATTUNEMENT_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfattunement entries', e);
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
      const newEntry: SelfAttunementEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_ATTUNEMENT_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatActivatedOrNeededStabilizing: '',
        howIStabilizedOrReturnedToGround: '',
        whatStabilizationLookedOrFeltLike: '',
        resistanceOrUrgeToStayActivated: '',
        intensityOfActivationOrNeed: '',
        whatHelpedStabilize: '',
        barriersOrInternalConflict: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrSenseOfGroundedness: '',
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
          Moments of Self-Attunement
        </h1>
        <p className="text-gray-400 mb-6">
          Gently Tuning Into My Inner Signals, Needs, and Body Wisdom — private, device-only practice
        </p>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="space-y-5 bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-10">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of self-attunement"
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
            <label className="block text-sm text-gray-300 mb-1">What inner signal or need I noticed</label>
            <textarea
              name="whatInnerSignalOrNeedINoticed"
              value={form.whatInnerSignalOrNeedINoticed}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What signal, sensation, emotion, or need did you notice arising?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I tuned in or listened</label>
            <textarea
              name="howITunedInOrListened"
              value={form.howITunedInOrListened}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you gently turn toward and listen to the signal?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Body sensations or somatic cues</label>
            <textarea
              name="bodySensationsOrSomaticCues"
              value={form.bodySensationsOrSomaticCues}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What body sensations or somatic cues accompanied the signal?"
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
              placeholder="Which emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of signal or need (1–10)</label>
            <input
              type="text"
              name="intensityOfSignalOrNeed"
              value={form.intensityOfSignalOrNeed}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="e.g. 6"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What the signal seemed to be asking for</label>
            <textarea
              name="whatTheSignalSeemedToBeAskingFor"
              value={form.whatTheSignalSeemedToBeAskingFor}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did the signal seem to be asking for or pointing toward?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I responded or attended</label>
            <textarea
              name="howIRespondedOrAttended"
              value={form.howIRespondedOrAttended}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you respond to or attend to the signal?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or distraction from listening</label>
            <textarea
              name="barriersOrDistractionFromListening"
              value={form.barriersOrDistractionFromListening}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it hard to listen or attune (distraction, judgment, urge to fix)?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me attune</label>
            <textarea
              name="whatHelpedMeAttune"
              value={form.whatHelpedMeAttune}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported you in listening and attuning (pause, curiosity, body awareness)?"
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
              placeholder="What insight, clarity, or sense of connection remained afterward?"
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
              placeholder="Any further reflection on this moment of self-attunement"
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
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of self-attunement will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.whatInnerSignalOrNeedINoticed && (
                    <p className="mb-1"><span className="text-gray-400">Signal or need noticed:</span> {entry.whatInnerSignalOrNeedINoticed}</p>
                  )}
                  {entry.howITunedInOrListened && (
                    <p className="mb-1"><span className="text-gray-400">How I tuned in:</span> {entry.howITunedInOrListened}</p>
                  )}
                  {entry.bodySensationsOrSomaticCues && (
                    <p className="mb-1"><span className="text-gray-400">Body cues:</span> {entry.bodySensationsOrSomaticCues}</p>
                  )}
                  {entry.afterEffectOrInsight && (
                    <p className="mb-1"><span className="text-gray-400">After-effect or insight:</span> {entry.afterEffectOrInsight}</p>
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
