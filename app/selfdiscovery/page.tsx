'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELF_DISCOVERY_KEY = 'nxx-private-selfdiscovery-encrypted';

interface SelfDiscoveryEntry {
  id: string;
  date: string;
  title: string;
  situationOrContext: string;
  whatIExploredOrDiscovered: string;
  howIApproachedTheExploration: string;
  insightsOrRealizations: string;
  intensityOfDiscovery: string;
  bodySensations: string;
  emotionsPresent: string;
  whatSupportedTheProcess: string;
  questionsThatArose: string;
  afterEffectOrIntegration: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Moments of Self-Discovery & Personal Exploration vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfDiscoveryPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfDiscoveryEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrContext: '',
    whatIExploredOrDiscovered: '',
    howIApproachedTheExploration: '',
    insightsOrRealizations: '',
    intensityOfDiscovery: '',
    bodySensations: '',
    emotionsPresent: '',
    whatSupportedTheProcess: '',
    questionsThatArose: '',
    afterEffectOrIntegration: '',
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
        const raw = localStorage.getItem(SELF_DISCOVERY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load selfdiscovery entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: SelfDiscoveryEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELF_DISCOVERY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.insightsOrRealizations.trim() && !form.whatIExploredOrDiscovered.trim()) {
      setMessage('Please add at least a title, insight, or what you explored.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const entry: SelfDiscoveryEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrContext: '',
        whatIExploredOrDiscovered: '',
        howIApproachedTheExploration: '',
        insightsOrRealizations: '',
        intensityOfDiscovery: '',
        bodySensations: '',
        emotionsPresent: '',
        whatSupportedTheProcess: '',
        questionsThatArose: '',
        afterEffectOrIntegration: '',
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

        <h1 className="text-3xl font-bold mb-2">Moments of Self-Discovery & Personal Exploration</h1>
        <p className="text-slate-400 mb-6">
          A private, device-only space to record and reflect on moments of self-discovery — noticing new insights, patterns, strengths, and aspects of yourself with curiosity and care.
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
              placeholder="A short name for this discovery"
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
              placeholder="What was happening when this arose?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">What I explored or discovered</label>
            <textarea
              name="whatIExploredOrDiscovered"
              value={form.whatIExploredOrDiscovered}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What aspect of yourself, pattern, or insight did you explore?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">How I approached the exploration</label>
            <textarea
              name="howIApproachedTheExploration"
              value={form.howIApproachedTheExploration}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="How did you inquire, notice, or engage with this?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Insights or realizations</label>
            <textarea
              name="insightsOrRealizations"
              value={form.insightsOrRealizations}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What became clearer or newly visible?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Intensity of discovery (1-10)</label>
              <input
                type="text"
                name="intensityOfDiscovery"
                value={form.intensityOfDiscovery}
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
            <label className="block text-sm font-medium text-slate-300 mb-1">What supported the process</label>
            <textarea
              name="whatSupportedTheProcess"
              value={form.whatSupportedTheProcess}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What helped you stay curious or open?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Questions that arose</label>
            <textarea
              name="questionsThatArose"
              value={form.questionsThatArose}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="What questions or further curiosities emerged?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">After-effect or integration</label>
            <textarea
              name="afterEffectOrIntegration"
              value={form.afterEffectOrIntegration}
              onChange={handleChange}
              rows={2}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="How does this feel now, or how might you carry it?"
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
              placeholder="A kind note to yourself about this exploration"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Reflection</label>
            <textarea
              name="reflection"
              value={form.reflection}
              onChange={handleChange}
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              placeholder="Any further reflections"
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
              placeholder="Anything else"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving...' : 'Save private entry'}
          </button>
          {message && <p className="text-sm text-center text-cyan-300">{message}</p>}
        </form>

        {entries.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-4">Your private entries ({entries.length})</h2>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-slate-900/40 border border-slate-800 rounded-lg p-4 text-sm">
                  <div className="flex justify-between text-slate-400 mb-2">
                    <span>{entry.date}</span>
                    <span>{entry.title || 'Untitled'}</span>
                  </div>
                  {entry.insightsOrRealizations && (
                    <p className="text-slate-200 mb-1"><span className="text-slate-500">Insight:</span> {entry.insightsOrRealizations}</p>
                  )}
                  {entry.whatIExploredOrDiscovered && (
                    <p className="text-slate-300"><span className="text-slate-500">Explored:</span> {entry.whatIExploredOrDiscovered}</p>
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
