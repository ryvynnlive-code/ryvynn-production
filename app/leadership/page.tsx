'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const LEADERSHIP_KEY = 'nxx-private-leadership-encrypted';

interface LeadershipEntry {
  id: string;
  date: string;
  title: string;
  situationOrChallenge: string;
  opportunityForLeadership: string;
  whatAgencyMeansHere: string;
  valuesGuidingTheChoice: string;
  actionTakenOrPlanned: string;
  fearsOrResistance: string;
  bodySensationsOfAgency: string;
  intensityOfAgencyBefore: string;
  intensityOfAgencyAfter: string;
  whatHelpedClaimAgency: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Leadership & Agency vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateLeadershipPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<LeadershipEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrChallenge: '',
    opportunityForLeadership: '',
    whatAgencyMeansHere: '',
    valuesGuidingTheChoice: '',
    actionTakenOrPlanned: '',
    fearsOrResistance: '',
    bodySensationsOfAgency: '',
    intensityOfAgencyBefore: '',
    intensityOfAgencyAfter: '',
    whatHelpedClaimAgency: '',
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
        const raw = localStorage.getItem(LEADERSHIP_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load leadership entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: LeadershipEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(LEADERSHIP_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: LeadershipEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrChallenge: '',
        opportunityForLeadership: '',
        whatAgencyMeansHere: '',
        valuesGuidingTheChoice: '',
        actionTakenOrPlanned: '',
        fearsOrResistance: '',
        bodySensationsOfAgency: '',
        intensityOfAgencyBefore: '',
        intensityOfAgencyAfter: '',
        whatHelpedClaimAgency: '',
        selfCompassionNote: '',
        reflection: '',
        notes: '',
      });
      setMessage('Entry saved privately on this device only.');
    } catch (err) {
      setMessage('Unable to save. Please check your passphrase and try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this private entry from this device?')) return;
    const next = entries.filter((e) => e.id !== id);
    await saveEntries(next);
    setMessage('Entry deleted.');
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-ryvynn-purple">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Leadership & Agency</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to notice opportunities for self-leadership, claim personal agency, align actions with values, and practice responding from choice rather than reactivity or external pressure.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-green-950/50 border border-green-800 rounded-lg text-green-300 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mb-10 bg-gray-900/30 border border-gray-800 rounded-xl p-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title (optional)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A short name for this leadership practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or challenge</label>
            <textarea
              value={form.situationOrChallenge}
              onChange={(e) => setForm({ ...form, situationOrChallenge: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What situation, decision, relationship, or internal state is calling for your leadership?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Opportunity for leadership</label>
            <textarea
              value={form.opportunityForLeadership}
              onChange={(e) => setForm({ ...form, opportunityForLeadership: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Where can you take ownership, set a direction, or respond with agency?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What agency means here</label>
            <textarea
              value={form.whatAgencyMeansHere}
              onChange={(e) => setForm({ ...form, whatAgencyMeansHere: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What does choosing for yourself look like in this specific moment?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Values guiding the choice</label>
            <textarea
              value={form.valuesGuidingTheChoice}
              onChange={(e) => setForm({ ...form, valuesGuidingTheChoice: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Which personal values or principles are informing how you want to lead yourself?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Action taken or planned</label>
            <textarea
              value={form.actionTakenOrPlanned}
              onChange={(e) => setForm({ ...form, actionTakenOrPlanned: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The concrete step, boundary, conversation, or internal shift you are choosing"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Fears or resistance</label>
            <textarea
              value={form.fearsOrResistance}
              onChange={(e) => setForm({ ...form, fearsOrResistance: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What fears, old patterns, or external pressures are present?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations of agency</label>
            <textarea
              value={form.bodySensationsOfAgency}
              onChange={(e) => setForm({ ...form, bodySensationsOfAgency: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What do you notice in your body when you consider claiming agency?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Agency intensity before</label>
              <input
                type="text"
                value={form.intensityOfAgencyBefore}
                onChange={(e) => setForm({ ...form, intensityOfAgencyBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Agency intensity after</label>
              <input
                type="text"
                value={form.intensityOfAgencyAfter}
                onChange={(e) => setForm({ ...form, intensityOfAgencyAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped claim agency</label>
            <textarea
              value={form.whatHelpedClaimAgency}
              onChange={(e) => setForm({ ...form, whatHelpedClaimAgency: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Pausing, naming values, small experiment, self-compassion, support..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about practicing leadership"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you notice about your capacity to lead yourself"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Anything else you want to keep private here"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Leadership Entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first self-leadership practice will appear here, encrypted on this device only.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{entry.title || 'Untitled entry'}</p>
                    <p className="text-xs text-gray-500">{entry.date}</p>
                  </div>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <div className="text-sm text-gray-300 space-y-1">
                  {entry.situationOrChallenge && <p><span className="text-gray-500">Situation:</span> {entry.situationOrChallenge}</p>}
                  {entry.opportunityForLeadership && <p><span className="text-gray-500">Opportunity:</span> {entry.opportunityForLeadership}</p>}
                  {entry.actionTakenOrPlanned && <p><span className="text-gray-500">Action:</span> {entry.actionTakenOrPlanned}</p>}
                  {(entry.intensityOfAgencyBefore || entry.intensityOfAgencyAfter) && (
                    <p className="text-xs text-gray-500">
                      Agency intensity: {entry.intensityOfAgencyBefore || '–'} → {entry.intensityOfAgencyAfter || '–'}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
