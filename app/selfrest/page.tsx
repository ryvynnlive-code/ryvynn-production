'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_REST_KEY = 'nxx-private-selfrest-encrypted';

interface SelfRestEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatINeededRestFrom: string;
  howIAllowedRest: string;
  permissionIGaveMyself: string;
  whatRestFeltLike: string;
  intensityOfNeed: string;
  whatHelpedAllowRest: string;
  barriersOrGuilt: string;
  bodySensations: string;
  emotionsPresent: string;
  afterEffectOrSenseOfRest: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Rest & Allowing Rest and Recovery Without Guilt vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfRestPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfRestEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatINeededRestFrom: '',
    howIAllowedRest: '',
    permissionIGaveMyself: '',
    whatRestFeltLike: '',
    intensityOfNeed: '',
    whatHelpedAllowRest: '',
    barriersOrGuilt: '',
    bodySensations: '',
    emotionsPresent: '',
    afterEffectOrSenseOfRest: '',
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
        const raw = localStorage.getItem(SELF_REST_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfrest entries', e);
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
      const newEntry: SelfRestEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const updated = [newEntry, ...entries].slice(0, 200);
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(SELF_REST_KEY, encrypted);
      setEntries(updated);
      setForm({
        title: '',
        situationOrContext: '',
        whatINeededRestFrom: '',
        howIAllowedRest: '',
        permissionIGaveMyself: '',
        whatRestFeltLike: '',
        intensityOfNeed: '',
        whatHelpedAllowRest: '',
        barriersOrGuilt: '',
        bodySensations: '',
        emotionsPresent: '',
        afterEffectOrSenseOfRest: '',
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
          Moments of Self-Rest
        </h1>
        <p className="text-gray-400 mb-2 text-lg">
          Allowing Rest and Recovery Without Guilt
        </p>
        <p className="text-gray-500 text-sm mb-8">
          A private, device-only space to notice and honor moments when you give yourself permission to rest, recover, and pause without judgment. Nothing leaves this device.
        </p>

        <PrivacyAssurance />

        {message && (
          <div className="mb-6 p-4 bg-gray-900 border border-cyan-800 rounded-lg text-cyan-300 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 mb-12 bg-gray-950 border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-cyan-300">New Moment of Self-Rest</h2>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="A short name for this moment of allowing rest"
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
            <label className="block text-sm text-gray-300 mb-1">What I needed rest from</label>
            <textarea
              name="whatINeededRestFrom"
              value={form.whatINeededRestFrom}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What were you needing rest, recovery, or a pause from?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">How I allowed rest</label>
            <textarea
              name="howIAllowedRest"
              value={form.howIAllowedRest}
              onChange={handleChange}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you allow or create space for rest or recovery?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Permission I gave myself</label>
            <textarea
              name="permissionIGaveMyself"
              value={form.permissionIGaveMyself}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What permission or allowance did you offer yourself?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What rest felt like</label>
            <textarea
              name="whatRestFeltLike"
              value={form.whatRestFeltLike}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What did allowing rest feel like in the moment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Intensity of the need (1–10)</label>
            <input
              type="text"
              name="intensityOfNeed"
              value={form.intensityOfNeed}
              onChange={handleChange}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How strong was the need for rest?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">What helped me allow rest</label>
            <textarea
              name="whatHelpedAllowRest"
              value={form.whatHelpedAllowRest}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="What supported you in giving yourself this rest?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Barriers or guilt that arose</label>
            <textarea
              name="barriersOrGuilt"
              value={form.barriersOrGuilt}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="Any internal barriers, guilt, or pressure that showed up?"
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
            <label className="block text-sm text-gray-300 mb-1">After-effect or sense of rest</label>
            <textarea
              name="afterEffectOrSenseOfRest"
              value={form.afterEffectOrSenseOfRest}
              onChange={handleChange}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-cyan-500 outline-none"
              placeholder="How did you feel afterward, or what sense of rest remained?"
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
              placeholder="What stands out as you look back on this moment of allowing rest?"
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
        </form>

        <div>
          <h2 className="text-xl font-semibold text-cyan-300 mb-4">Your Private Moments</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500">No entries yet. Your first moment of self-rest will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-6">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-medium text-white">{entry.title || 'Untitled moment'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.situationOrContext && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Context:</span> {entry.situationOrContext}</p>}
                  {entry.whatINeededRestFrom && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Needed rest from:</span> {entry.whatINeededRestFrom}</p>}
                  {entry.howIAllowedRest && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">How I allowed it:</span> {entry.howIAllowedRest}</p>}
                  {entry.permissionIGaveMyself && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Permission:</span> {entry.permissionIGaveMyself}</p>}
                  {entry.whatRestFeltLike && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">What rest felt like:</span> {entry.whatRestFeltLike}</p>}
                  {entry.intensityOfNeed && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Intensity of need:</span> {entry.intensityOfNeed}</p>}
                  {entry.whatHelpedAllowRest && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">What helped:</span> {entry.whatHelpedAllowRest}</p>}
                  {entry.barriersOrGuilt && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Barriers/guilt:</span> {entry.barriersOrGuilt}</p>}
                  {entry.bodySensations && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>}
                  {entry.emotionsPresent && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Emotions:</span> {entry.emotionsPresent}</p>}
                  {entry.afterEffectOrSenseOfRest && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">After-effect:</span> {entry.afterEffectOrSenseOfRest}</p>}
                  {entry.selfCompassionNote && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-sm text-gray-300"><span className="text-gray-500">Notes:</span> {entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
