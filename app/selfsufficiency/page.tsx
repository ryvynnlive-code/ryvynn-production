'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_SUFFICIENCY_KEY = 'nxx-private-selfsufficiency-encrypted';

interface SelfSufficiencyEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatINeededOrWanted: string;
  howIMetItMyself: string;
  resourcesIDrewOn: string;
  whatSufficiencyFeltLike: string;
  intensityOfSelfReliance: string;
  whatHelpedTrustMyCapacity: string;
  barriersOrDoubt: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrSenseOfSufficiency: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Sufficiency & Trusting My Own Capacity to Meet My Needs vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfSufficiencyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfSufficiencyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatINeededOrWanted: '',
    howIMetItMyself: '',
    resourcesIDrewOn: '',
    whatSufficiencyFeltLike: '',
    intensityOfSelfReliance: '',
    whatHelpedTrustMyCapacity: '',
    barriersOrDoubt: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrSenseOfSufficiency: '',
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
        const raw = localStorage.getItem(SELF_SUFFICIENCY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfsufficiency entries', e);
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
      const newEntry: SelfSufficiencyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_SUFFICIENCY_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatINeededOrWanted: '',
        howIMetItMyself: '',
        resourcesIDrewOn: '',
        whatSufficiencyFeltLike: '',
        intensityOfSelfReliance: '',
        whatHelpedTrustMyCapacity: '',
        barriersOrDoubt: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrSenseOfSufficiency: '',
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
          Moments of Self-Sufficiency
        </h1>
        <p className="text-gray-400 mb-6">
          Trusting My Own Capacity to Meet My Needs — private, device-only practice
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
              placeholder="A short name for this moment of self-sufficiency"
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
            <label className="block text-sm text-gray-300 mb-1">What I needed or wanted</label>
            <textarea
              name="whatINeededOrWanted"
              value={form.whatINeededOrWanted}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did you need or want in this moment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I met it myself</label>
            <textarea
              name="howIMetItMyself"
              value={form.howIMetItMyself}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you meet this need or want using your own capacity?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Resources I drew on</label>
            <textarea
              name="resourcesIDrewOn"
              value={form.resourcesIDrewOn}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What internal or available resources did you draw upon?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What sufficiency felt like</label>
            <textarea
              name="whatSufficiencyFeltLike"
              value={form.whatSufficiencyFeltLike}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did the sense of self-sufficiency look or feel like?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of self-reliance (1–10)</label>
            <input
              type="text"
              name="intensityOfSelfReliance"
              value={form.intensityOfSelfReliance}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="e.g. 7"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me trust my capacity</label>
            <textarea
              name="whatHelpedTrustMyCapacity"
              value={form.whatHelpedTrustMyCapacity}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported you in trusting your own ability?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or doubt</label>
            <textarea
              name="barriersOrDoubt"
              value={form.barriersOrDoubt}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any internal barriers, doubt, or resistance that arose?"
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
              placeholder="Which emotions were present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">After-effect or sense of sufficiency</label>
            <textarea
              name="afterEffectOrSenseOfSufficiency"
              value={form.afterEffectOrSenseOfSufficiency}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you feel afterward, or what sense of sufficiency remained?"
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
              placeholder="Any further reflection on this moment of self-sufficiency"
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
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of self-sufficiency will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.whatINeededOrWanted && (
                    <p className="mb-1"><span className="text-gray-400">Needed/wanted:</span> {entry.whatINeededOrWanted}</p>
                  )}
                  {entry.howIMetItMyself && (
                    <p className="mb-1"><span className="text-gray-400">How I met it:</span> {entry.howIMetItMyself}</p>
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
