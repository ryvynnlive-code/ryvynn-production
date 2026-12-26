'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const MONITORING_KEY = 'nxx-private-monitoring-encrypted';

interface MonitoringEntry {
  id: string;
  date: string;
  title: string;
  symptomOrBehavior: string;
  intensity: string;
  duration: string;
  contextOrTriggers: string;
  bodySensations: string;
  thoughtsAndEmotions: string;
  interventionsUsed: string;
  intensityAfter: string;
  whatHelped: string;
  outcome: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Monitoring vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateMonitoringPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<MonitoringEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    symptomOrBehavior: '',
    intensity: '',
    duration: '',
    contextOrTriggers: '',
    bodySensations: '',
    thoughtsAndEmotions: '',
    interventionsUsed: '',
    intensityAfter: '',
    whatHelped: '',
    outcome: '',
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
        const encrypted = localStorage.getItem(MONITORING_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load self-monitoring entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: MonitoringEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(MONITORING_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.symptomOrBehavior.trim() && !form.title.trim()) {
      setMessage('Please describe what you are tracking or give it a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: MonitoringEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      symptomOrBehavior: '',
      intensity: '',
      duration: '',
      contextOrTriggers: '',
      bodySensations: '',
      thoughtsAndEmotions: '',
      interventionsUsed: '',
      intensityAfter: '',
      whatHelped: '',
      outcome: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Self-monitoring entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading private vault…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan text-sm hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Monitoring & Symptom Tracking</h1>
          <p className="text-gray-400 text-sm">
            Private, device-only log for tracking symptoms, behaviors, intensity, context, and interventions over time. Nothing is stored on any server.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="e.g. Evening craving, work stress impulse"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Symptom / Behavior Tracked</label>
            <textarea
              value={form.symptomOrBehavior}
              onChange={(e) => setForm({ ...form, symptomOrBehavior: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Describe the symptom, mood, behavior, or experience being tracked"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity (1–10)</label>
              <input
                type="text"
                value={form.intensity}
                onChange={(e) => setForm({ ...form, intensity: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 7"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Context / Triggers</label>
              <input
                type="text"
                value={form.contextOrTriggers}
                onChange={(e) => setForm({ ...form, contextOrTriggers: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="What was happening?"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body Sensations</label>
            <textarea
              value={form.bodySensations}
              onChange={(e) => setForm({ ...form, bodySensations: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Body sensations associated with this experience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Thoughts & Emotions</label>
            <textarea
              value={form.thoughtsAndEmotions}
              onChange={(e) => setForm({ ...form, thoughtsAndEmotions: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Thoughts and emotions present"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Interventions / Skills Used</label>
            <textarea
              value={form.interventionsUsed}
              onChange={(e) => setForm({ ...form, interventionsUsed: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What skills, practices, or supports did you use?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration / Length</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Additional Notes on Change</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 3"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Breath, grounding, delay technique, support, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome</label>
            <textarea
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What was the result or change after intervening?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Kind words to yourself about this practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What did you learn? How might this support future moments?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any additional context…"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Entry Privately'}
          </button>
          {message && <p className="text-center text-sm text-ryvynn-cyan">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Self-Monitoring & Symptom Trackings ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No practices logged yet. Add one above — they stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || 'Self-Monitoring & Symptom Tracking'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.symptomOrBehavior && <p className="text-sm text-gray-300"><span className="text-gray-500">Tracked:</span> {entry.symptomOrBehavior}</p>}
                {entry.intensity && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity:</span> {entry.intensity}</p>}
                {entry.contextOrTriggers && <p className="text-sm text-gray-300"><span className="text-gray-500">Context:</span> {entry.contextOrTriggers}</p>}
                {entry.bodySensations && <p className="text-sm text-gray-300"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>}
                {entry.interventionsUsed && <p className="text-sm text-gray-300"><span className="text-gray-500">Interventions:</span> {entry.interventionsUsed}</p>}
                {entry.intensityAfter && <p className="text-sm text-gray-300"><span className="text-gray-500">Change:</span> {entry.intensityAfter}</p>}
                {entry.whatHelped && <p className="text-sm text-gray-300"><span className="text-gray-500">What helped:</span> {entry.whatHelped}</p>}
                {entry.outcome && <p className="text-sm text-gray-300"><span className="text-gray-500">Outcome:</span> {entry.outcome}</p>}
                {entry.selfCompassionNote && <p className="text-sm text-gray-300"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm text-gray-400 italic">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
