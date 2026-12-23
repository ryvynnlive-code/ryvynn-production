'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EFFICACY_KEY = 'nxx-private-efficacy-encrypted';

interface EfficacyEntry {
  id: string;
  date: string;
  title: string;
  situationOrDomain: string;
  masteryExperience: string;
  whatWasDifficult: string;
  evidenceOfCapability: string;
  intensityOfEfficacyBefore: string;
  intensityOfEfficacyAfter: string;
  emotionalAndPhysicalState: string;
  whatHelpedBuildEfficacy: string;
  nextSmallStep: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Self-Efficacy & Mastery Experiences vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateEfficacyPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<EfficacyEntry[]>([]);
  const [form, setForm] = useState({
    title: '',
    situationOrDomain: '',
    masteryExperience: '',
    whatWasDifficult: '',
    evidenceOfCapability: '',
    intensityOfEfficacyBefore: '',
    intensityOfEfficacyAfter: '',
    emotionalAndPhysicalState: '',
    whatHelpedBuildEfficacy: '',
    nextSmallStep: '',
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
        const raw = localStorage.getItem(EFFICACY_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        console.error('Failed to load efficacy entries', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function saveEntries(next: EfficacyEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(next), pass);
    localStorage.setItem(EFFICACY_KEY, encrypted);
    setEntries(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const entry: EfficacyEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        ...form,
      };
      const next = [entry, ...entries].slice(0, 200);
      await saveEntries(next);
      setForm({
        title: '',
        situationOrDomain: '',
        masteryExperience: '',
        whatWasDifficult: '',
        evidenceOfCapability: '',
        intensityOfEfficacyBefore: '',
        intensityOfEfficacyAfter: '',
        emotionalAndPhysicalState: '',
        whatHelpedBuildEfficacy: '',
        nextSmallStep: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Self-Efficacy & Mastery Experiences</h1>
          <p className="text-gray-400 text-sm">
            Private device-only space to record mastery experiences, notice evidence of your capability, track shifts in self-efficacy, and identify the next small step that builds confidence.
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
              placeholder="A short name for this mastery experience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or domain</label>
            <input
              type="text"
              value={form.situationOrDomain}
              onChange={(e) => setForm({ ...form, situationOrDomain: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Recovery, relationships, skill, work, self-care, boundary..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Mastery experience (what you did or accomplished)</label>
            <textarea
              value={form.masteryExperience}
              onChange={(e) => setForm({ ...form, masteryExperience: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you attempted, practiced, or completed — even a small step counts"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What was difficult</label>
            <textarea
              value={form.whatWasDifficult}
              onChange={(e) => setForm({ ...form, whatWasDifficult: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Challenges, fears, or obstacles you faced"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Evidence of capability (what this shows about you)</label>
            <textarea
              value={form.evidenceOfCapability}
              onChange={(e) => setForm({ ...form, evidenceOfCapability: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What this experience reveals about your strength, skill, or resilience"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Efficacy intensity before (1–10)</label>
              <input
                type="text"
                value={form.intensityOfEfficacyBefore}
                onChange={(e) => setForm({ ...form, intensityOfEfficacyBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Efficacy intensity after (1–10)</label>
              <input
                type="text"
                value={form.intensityOfEfficacyAfter}
                onChange={(e) => setForm({ ...form, intensityOfEfficacyAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
                placeholder="1–10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Emotional and physical state</label>
            <textarea
              value={form.emotionalAndPhysicalState}
              onChange={(e) => setForm({ ...form, emotionalAndPhysicalState: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="How your body and emotions felt before/during/after"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helped build efficacy</label>
            <textarea
              value={form.whatHelpedBuildEfficacy}
              onChange={(e) => setForm({ ...form, whatHelpedBuildEfficacy: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="Preparation, support, self-talk, past successes, small steps..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Next small step</label>
            <textarea
              value={form.nextSmallStep}
              onChange={(e) => setForm({ ...form, nextSmallStep: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="One concrete next action that continues building confidence"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="A kind message to yourself about this experience"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-ryvynn-purple outline-none"
              placeholder="What you notice about your growing sense of capability"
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
            {saving ? 'Saving privately...' : 'Save Efficacy Entry'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your first mastery experience will appear here, encrypted on this device only.</p>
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
                  {entry.situationOrDomain && <p><span className="text-gray-500">Domain:</span> {entry.situationOrDomain}</p>}
                  {entry.masteryExperience && <p><span className="text-gray-500">Experience:</span> {entry.masteryExperience}</p>}
                  {entry.evidenceOfCapability && <p><span className="text-gray-500">Evidence:</span> {entry.evidenceOfCapability}</p>}
                  {(entry.intensityOfEfficacyBefore || entry.intensityOfEfficacyAfter) && (
                    <p className="text-xs text-gray-500">
                      Efficacy intensity: {entry.intensityOfEfficacyBefore || '–'} → {entry.intensityOfEfficacyAfter || '–'}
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
