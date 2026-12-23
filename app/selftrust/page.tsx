'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const SELFTRUST_KEY = 'nxx-private-selftrust-encrypted';

interface SelfTrustEntry {
  id: string;
  date: string;
  title: string;
  situationOrDecision: string;
  whatMyInnerAuthoritySays: string;
  evidenceOfPastSelfTrust: string;
  fearsOrDoubts: string;
  bodySensationsOfTrustOrDoubt: string;
  whatIChooseToHonor: string;
  intensityOfSelfTrustBefore: string;
  intensityOfSelfTrustAfter: string;
  whatHelpedStrengthenTrust: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Trust & Inner Authority vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateSelfTrustPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<SelfTrustEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrDecision: '',
    whatMyInnerAuthoritySays: '',
    evidenceOfPastSelfTrust: '',
    fearsOrDoubts: '',
    bodySensationsOfTrustOrDoubt: '',
    whatIChooseToHonor: '',
    intensityOfSelfTrustBefore: '',
    intensityOfSelfTrustAfter: '',
    whatHelpedStrengthenTrust: '',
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
        const raw = localStorage.getItem(SELFTRUST_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load self-trust entries', e);
      }
      setLoading(false);
    }
    load();
  }, [authLoading, user]);

  async function saveEntries(next: SelfTrustEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(SELFTRUST_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const newEntry: SelfTrustEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    await saveEntries([newEntry, ...entries]);
    setForm({
      title: '',
      situationOrDecision: '',
      whatMyInnerAuthoritySays: '',
      evidenceOfPastSelfTrust: '',
      fearsOrDoubts: '',
      bodySensationsOfTrustOrDoubt: '',
      whatIChooseToHonor: '',
      intensityOfSelfTrustBefore: '',
      intensityOfSelfTrustAfter: '',
      whatHelpedStrengthenTrust: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Self-Trust & Inner Authority entry saved privately on this device.');
    setTimeout(() => setMessage(''), 4000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this self-trust entry from this device?')) return;
    await saveEntries(entries.filter((e) => e.id !== id));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-gray-400">Loading your private Self-Trust & Inner Authority vault...</p>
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Trust & Inner Authority</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to strengthen trust in your own knowing, honor your inner authority, examine doubts with compassion, and practice choosing from self-trust rather than external approval or fear.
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
              placeholder="A short name for this self-trust practice"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or decision</label>
            <textarea
              value={form.situationOrDecision}
              onChange={(e) => setForm({ ...form, situationOrDecision: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What choice, boundary, direction, or response are you considering?"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What my inner authority says</label>
            <textarea
              value={form.whatMyInnerAuthoritySays}
              onChange={(e) => setForm({ ...form, whatMyInnerAuthoritySays: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The clear, quiet, or firm knowing that arises when you pause and listen inward"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence of past self-trust</label>
            <textarea
              value={form.evidenceOfPastSelfTrust}
              onChange={(e) => setForm({ ...form, evidenceOfPastSelfTrust: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Times you trusted yourself and it served you, or moments you wish you had"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Fears or doubts</label>
            <textarea
              value={form.fearsOrDoubts}
              onChange={(e) => setForm({ ...form, fearsOrDoubts: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What the inner critic, past wounds, or external voices are saying"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Body sensations of trust or doubt</label>
            <textarea
              value={form.bodySensationsOfTrustOrDoubt}
              onChange={(e) => setForm({ ...form, bodySensationsOfTrustOrDoubt: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Openness, grounding, tightness, fluttering, steadiness..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I choose to honor</label>
            <textarea
              value={form.whatIChooseToHonor}
              onChange={(e) => setForm({ ...form, whatIChooseToHonor: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="The action, boundary, or stance that aligns with your inner authority"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Self-trust intensity before (1–10)</label>
              <input
                type="text"
                value={form.intensityOfSelfTrustBefore}
                onChange={(e) => setForm({ ...form, intensityOfSelfTrustBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Self-trust intensity after (1–10)</label>
              <input
                type="text"
                value={form.intensityOfSelfTrustAfter}
                onChange={(e) => setForm({ ...form, intensityOfSelfTrustAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped strengthen trust</label>
            <textarea
              value={form.whatHelpedStrengthenTrust}
              onChange={(e) => setForm({ ...form, whatHelpedStrengthenTrust: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Pausing, body scan, recalling evidence, compassionate self-talk..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about this process"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you notice about your capacity for self-trust"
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
            {saving ? 'Saving privately...' : 'Save Self-Trust Entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first self-trust practice will appear here, encrypted on this device only.</p>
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
                  {entry.situationOrDecision && <p><span className="text-gray-500">Situation:</span> {entry.situationOrDecision}</p>}
                  {entry.whatMyInnerAuthoritySays && <p><span className="text-gray-500">Inner authority:</span> {entry.whatMyInnerAuthoritySays}</p>}
                  {entry.whatIChooseToHonor && <p><span className="text-gray-500">Choose to honor:</span> {entry.whatIChooseToHonor}</p>}
                  {(entry.intensityOfSelfTrustBefore || entry.intensityOfSelfTrustAfter) && (
                    <p className="text-xs text-gray-500">
                      Self-trust intensity: {entry.intensityOfSelfTrustBefore || '–'} → {entry.intensityOfSelfTrustAfter || '–'}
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
