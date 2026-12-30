'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_ADVOCACY_KEY = 'nxx-private-selfadvocacy-encrypted';

interface SelfAdvocacyEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatINeededOrWanted: string;
  howIAdvocatedForMyself: string;
  whatISaidOrDid: string;
  intensityOfAdvocacyOrCourage: string;
  bodySensations: string;
  emotionsPresent: string;
  whatHelpedMeSpeakUpOrAct: string;
  barriersOrSelfSilencing: string;
  outcomeOrResponse: string;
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
      'Set a private passphrase for your encrypted Moments of Self-Advocacy & Honoring My Voice vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfAdvocacyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfAdvocacyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatINeededOrWanted: '',
    howIAdvocatedForMyself: '',
    whatISaidOrDid: '',
    intensityOfAdvocacyOrCourage: '',
    bodySensations: '',
    emotionsPresent: '',
    whatHelpedMeSpeakUpOrAct: '',
    barriersOrSelfSilencing: '',
    outcomeOrResponse: '',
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
        const raw = localStorage.getItem(SELF_ADVOCACY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfadvocacy entries', e);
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
      const newEntry: SelfAdvocacyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_ADVOCACY_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatINeededOrWanted: '',
        howIAdvocatedForMyself: '',
        whatISaidOrDid: '',
        intensityOfAdvocacyOrCourage: '',
        bodySensations: '',
        emotionsPresent: '',
        whatHelpedMeSpeakUpOrAct: '',
        barriersOrSelfSilencing: '',
        outcomeOrResponse: '',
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
          Moments of Self-Advocacy & Honoring My Voice
        </h1>
        <p className="text-gray-400 mb-6">
          A private, device-only space to notice and honor moments when you spoke up, held a boundary, or advocated for your needs and voice. Nothing is stored on any server.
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
              placeholder="A short name for this moment of self-advocacy"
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
              placeholder="What was happening when you had a chance to speak up or advocate?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I needed or wanted</label>
            <textarea
              name="whatINeededOrWanted"
              value={form.whatINeededOrWanted}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What need, boundary, preference, or truth wanted to be voiced?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I advocated for myself</label>
            <textarea
              name="howIAdvocatedForMyself"
              value={form.howIAdvocatedForMyself}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did advocating for yourself look or feel like in the moment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What I said or did</label>
            <textarea
              name="whatISaidOrDid"
              value={form.whatISaidOrDid}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="The words, actions, or stance you took"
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
                placeholder="What did you notice in your body as you advocated?"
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
                placeholder="What feelings accompanied the self-advocacy?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of advocacy or courage (1–10)</label>
            <input
              type="text"
              name="intensityOfAdvocacyOrCourage"
              value={form.intensityOfAdvocacyOrCourage}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How fully did the self-advocacy or courage land?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me speak up or act</label>
            <textarea
              name="whatHelpedMeSpeakUpOrAct"
              value={form.whatHelpedMeSpeakUpOrAct}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it possible to speak up or hold the boundary?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or self-silencing</label>
            <textarea
              name="barriersOrSelfSilencing"
              value={form.barriersOrSelfSilencing}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What made it hard to advocate, or how did self-silencing show up?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Outcome or response</label>
            <textarea
              name="outcomeOrResponse"
              value={form.outcomeOrResponse}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What happened after you advocated? How did others or the situation respond?"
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
              placeholder="A kind note to yourself about this moment of speaking up"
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
              placeholder="What do you want to remember about advocating for yourself and honoring your voice?"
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
              placeholder="Anything else you want to keep private here"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately…' : 'Save privately on this device'}
          </button>
          {message && <p className="text-sm text-center text-cyan-300 mt-2">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-200">Your private entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first moment of self-advocacy will appear here — only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.situationOrContext && <p className="mb-1"><span className="text-gray-400">Context:</span> {entry.situationOrContext}</p>}
                  {entry.whatINeededOrWanted && <p className="mb-1"><span className="text-gray-400">Needed/wanted:</span> {entry.whatINeededOrWanted}</p>}
                  {entry.howIAdvocatedForMyself && <p className="mb-1"><span className="text-gray-400">How I advocated:</span> {entry.howIAdvocatedForMyself}</p>}
                  {entry.whatISaidOrDid && <p className="mb-1"><span className="text-gray-400">What I said/did:</span> {entry.whatISaidOrDid}</p>}
                  {entry.intensityOfAdvocacyOrCourage && <p className="mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityOfAdvocacyOrCourage}</p>}
                  {entry.bodySensations && <p className="mb-1"><span className="text-gray-400">Body:</span> {entry.bodySensations}</p>}
                  {entry.emotionsPresent && <p className="mb-1"><span className="text-gray-400">Emotions:</span> {entry.emotionsPresent}</p>}
                  {entry.whatHelpedMeSpeakUpOrAct && <p className="mb-1"><span className="text-gray-400">What helped:</span> {entry.whatHelpedMeSpeakUpOrAct}</p>}
                  {entry.barriersOrSelfSilencing && <p className="mb-1"><span className="text-gray-400">Barriers:</span> {entry.barriersOrSelfSilencing}</p>}
                  {entry.outcomeOrResponse && <p className="mb-1"><span className="text-gray-400">Outcome:</span> {entry.outcomeOrResponse}</p>}
                  {entry.afterEffectOrInsight && <p className="mb-1"><span className="text-gray-400">After-effect:</span> {entry.afterEffectOrInsight}</p>}
                  {entry.selfCompassionNote && <p className="mb-1"><span className="text-gray-400">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                  {entry.reflection && <p className="mb-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-gray-400">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
