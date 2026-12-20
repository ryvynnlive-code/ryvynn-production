'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SHAME_KEY = 'nxx-private-shame-encrypted';

interface ShameEntry {
  id: string;
  date: string;
  title: string;
  situationOrTrigger: string;
  intensityOfShame: string;
  bodySensations: string;
  shameNarrative: string;
  whoOrWhatJudging: string;
  evidenceAgainst: string;
  compassionateReframe: string;
  whatINeed: string;
  actionOrPlan: string;
  intensityAfter: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Shame Resilience vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateShamePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ShameEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrTrigger: '',
    intensityOfShame: '',
    bodySensations: '',
    shameNarrative: '',
    whoOrWhatJudging: '',
    evidenceAgainst: '',
    compassionateReframe: '',
    whatINeed: '',
    actionOrPlan: '',
    intensityAfter: '',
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
        const encrypted = localStorage.getItem(SHAME_KEY);
        if (encrypted) {
          const decrypted = await decrypt(encrypted, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed.slice(0, 50) : []);
          }
        }
      } catch (e) {
        console.error('Failed to load shame entries', e);
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(newEntries: ShameEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const limited = newEntries.slice(0, 50);
    const encrypted = await encrypt(JSON.stringify(limited), pass);
    localStorage.setItem(SHAME_KEY, encrypted);
    setEntries(limited);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrTrigger.trim() && !form.title.trim() && !form.shameNarrative.trim()) {
      setMessage('Please describe the situation, the shame narrative, or give the entry a title.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: ShameEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      title: '',
      situationOrTrigger: '',
      intensityOfShame: '',
      bodySensations: '',
      shameNarrative: '',
      whoOrWhatJudging: '',
      evidenceAgainst: '',
      compassionateReframe: '',
      whatINeed: '',
      actionOrPlan: '',
      intensityAfter: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Shame resilience entry saved privately on this device.');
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
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Shame Resilience & Self-Worth</h1>
          <p className="text-gray-400 mt-1">
            Private, device-only space to recognize, name, and transform shame with compassion and evidence. Nothing leaves this device.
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
              placeholder="e.g. After the meeting, or A moment of self-judgment"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or Trigger</label>
            <textarea
              value={form.situationOrTrigger}
              onChange={(e) => setForm({ ...form, situationOrTrigger: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What happened? What activated the shame?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity of Shame (1-10)</label>
              <input
                type="text"
                value={form.intensityOfShame}
                onChange={(e) => setForm({ ...form, intensityOfShame: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 8"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity After (optional)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                placeholder="e.g. 4"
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
              placeholder="Heat in face, tight chest, urge to hide, etc."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Shame Narrative / Critical Self-Talk</label>
            <textarea
              value={form.shameNarrative}
              onChange={(e) => setForm({ ...form, shameNarrative: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="What is the shame saying about me? 'I am bad because...'"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Who or What Am I Feeling Judged By?</label>
            <input
              type="text"
              value={form.whoOrWhatJudging}
              onChange={(e) => setForm({ ...form, whoOrWhatJudging: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Self, a specific person, society, past experience..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence Against the Shame Story</label>
            <textarea
              value={form.evidenceAgainst}
              onChange={(e) => setForm({ ...form, evidenceAgainst: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Facts, past actions, strengths, or context that contradict the narrative"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Compassionate Reframe / Self-Worth Affirmation</label>
            <textarea
              value={form.compassionateReframe}
              onChange={(e) => setForm({ ...form, compassionateReframe: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kinder, more accurate way to see this. What would I say to a friend?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What Do I Need Right Now?</label>
            <textarea
              value={form.whatINeed}
              onChange={(e) => setForm({ ...form, whatINeed: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Safety, rest, connection, repair, space, acknowledgment..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Action or Plan</label>
            <textarea
              value={form.actionOrPlan}
              onChange={(e) => setForm({ ...form, actionOrPlan: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="One small step toward meeting the need or reducing the grip of shame"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-Compassion Note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="A kind message to yourself about experiencing this"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Any insight about shame, self-worth, or what helps loosen its hold?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
              placeholder="Anything else you want to keep private"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition"
          >
            {saving ? 'Saving privately…' : 'Save Entry Privately'}
          </button>
          {message && <p className="text-sm text-green-400 text-center">{message}</p>}
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Saved Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries saved yet. Your first entry will appear here, encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{entry.title || entry.shameNarrative || entry.situationOrTrigger || 'Shame Entry'}</h3>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrTrigger && <p className="text-sm text-gray-300"><span className="text-gray-500">Situation:</span> {entry.situationOrTrigger}</p>}
                {entry.intensityOfShame && <p className="text-sm text-gray-300"><span className="text-gray-500">Intensity:</span> {entry.intensityOfShame}/10 {entry.intensityAfter && `→ ${entry.intensityAfter}`}</p>}
                {entry.bodySensations && <p className="text-sm text-gray-300"><span className="text-gray-500">Body:</span> {entry.bodySensations}</p>}
                {entry.shameNarrative && <p className="text-sm text-gray-300"><span className="text-gray-500">Narrative:</span> {entry.shameNarrative}</p>}
                {entry.whoOrWhatJudging && <p className="text-sm text-gray-300"><span className="text-gray-500">Judged by:</span> {entry.whoOrWhatJudging}</p>}
                {entry.evidenceAgainst && <p className="text-sm text-gray-300"><span className="text-gray-500">Evidence against:</span> {entry.evidenceAgainst}</p>}
                {entry.compassionateReframe && <p className="text-sm text-gray-300"><span className="text-gray-500">Reframe:</span> {entry.compassionateReframe}</p>}
                {entry.whatINeed && <p className="text-sm text-gray-300"><span className="text-gray-500">Need:</span> {entry.whatINeed}</p>}
                {entry.actionOrPlan && <p className="text-sm text-gray-300"><span className="text-gray-500">Action:</span> {entry.actionOrPlan}</p>}
                {entry.selfCompassionNote && <p className="text-sm text-gray-300"><span className="text-gray-500">Self-compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm text-gray-300"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-gray-400 italic text-sm">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
