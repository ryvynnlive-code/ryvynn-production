'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const FLOW_KEY = 'nxx-private-flow-encrypted';

interface FlowEntry {
  id: string;
  date: string;
  title: string;
  activityOrExperience: string;
  duration: string;
  intensityOfAbsorption: string;
  challengeSkillBalance: string;
  whatFacilitatedFlow: string;
  bodySensationsOrFeel: string;
  emotionsDuringAfter: string;
  insightsOrClarity: string;
  howItServesMe: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Flow & Deep Engagement vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateFlowPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<FlowEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    activityOrExperience: '',
    duration: '',
    intensityOfAbsorption: '',
    challengeSkillBalance: '',
    whatFacilitatedFlow: '',
    bodySensationsOrFeel: '',
    emotionsDuringAfter: '',
    insightsOrClarity: '',
    howItServesMe: '',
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
      if (authLoading || !user) return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      try {
        const encrypted = localStorage.getItem(FLOW_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 100) : []);
          }
        }
      } catch (err) {
        console.error('Failed to load flow entries', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: FlowEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = updated.slice(0, 100);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(FLOW_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() && !form.activityOrExperience.trim()) {
      setMessage('Please add at least a title or the activity/experience.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: FlowEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      activityOrExperience: '',
      duration: '',
      intensityOfAbsorption: '',
      challengeSkillBalance: '',
      whatFacilitatedFlow: '',
      bodySensationsOrFeel: '',
      emotionsDuringAfter: '',
      insightsOrClarity: '',
      howItServesMe: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Flow entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this flow entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Flow & Deep Engagement vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
              ← Dashboard
            </Link>
            <h1 className="text-3xl font-light mt-2">Flow & Deep Engagement Vault</h1>
            <p className="text-gray-400 text-sm mt-1">
              Private device-only space to notice, savor, and learn from moments of deep absorption and engagement.
            </p>
          </div>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950 border border-green-800 rounded-lg text-green-200 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-medium mb-4">New Flow Entry</h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., Coding session, walk in nature, conversation..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Activity or experience</label>
            <textarea
              value={form.activityOrExperience}
              onChange={(e) => setForm({ ...form, activityOrExperience: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What were you doing when flow emerged?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Duration (approx.)</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="e.g., 25 minutes, 2 hours"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Intensity of absorption (1–10)</label>
            <input
              type="text"
              value={form.intensityOfAbsorption}
              onChange={(e) => setForm({ ...form, intensityOfAbsorption: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How fully immersed did you feel?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Challenge–skill balance</label>
            <textarea
              value={form.challengeSkillBalance}
              onChange={(e) => setForm({ ...form, challengeSkillBalance: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Was it just right — challenging enough without overwhelm?"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">What facilitated the flow</label>
            <textarea
              value={form.whatFacilitatedFlow}
              onChange={(e) => setForm({ ...form, whatFacilitatedFlow: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Clear goals, feedback, environment, mindset..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Body sensations or felt sense</label>
            <textarea
              value={form.bodySensationsOrFeel}
              onChange={(e) => setForm({ ...form, bodySensationsOrFeel: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Emotions during and after</label>
            <textarea
              value={form.emotionsDuringAfter}
              onChange={(e) => setForm({ ...form, emotionsDuringAfter: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Insights, clarity, or shifts</label>
            <textarea
              value={form.insightsOrClarity}
              onChange={(e) => setForm({ ...form, insightsOrClarity: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">How this serves me / why it matters</label>
            <textarea
              value={form.howItServesMe}
              onChange={(e) => setForm({ ...form, howItServesMe: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <input
              type="text"
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind acknowledgment of this experience"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan text-black font-medium py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition"
          >
            {saving ? 'Saving privately...' : 'Save Flow Entry'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-light mb-4">Recent Flow Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Moments of deep engagement are welcome here.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-950 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-medium">{entry.title || 'Untitled flow'}</h3>
                    <span className="text-xs text-gray-500">{entry.date}</span>
                  </div>
                  {entry.activityOrExperience && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Activity:</span> {entry.activityOrExperience}</p>}
                  {entry.duration && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Duration:</span> {entry.duration}</p>}
                  {entry.intensityOfAbsorption && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Absorption:</span> {entry.intensityOfAbsorption}</p>}
                  {entry.challengeSkillBalance && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Balance:</span> {entry.challengeSkillBalance}</p>}
                  {entry.whatFacilitatedFlow && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Facilitated by:</span> {entry.whatFacilitatedFlow}</p>}
                  {entry.emotionsDuringAfter && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Emotions:</span> {entry.emotionsDuringAfter}</p>}
                  {entry.insightsOrClarity && <p className="text-sm text-gray-300 mb-2"><span className="text-gray-500">Insights:</span> {entry.insightsOrClarity}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-3"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete from this device
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
