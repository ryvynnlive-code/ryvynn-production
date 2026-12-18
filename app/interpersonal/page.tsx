'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const INTERPERSONAL_KEY = 'nxx-private-interpersonal-encrypted';

interface InterpersonalEntry {
  id: string;
  date: string;
  situationOrRelationship: string;
  objectiveOrGoal: string;
  skillUsed: string;
  descriptionOfPractice: string;
  intensityBefore: string;
  intensityAfter: string;
  outcomeOrResponse: string;
  whatWentWell: string;
  whatToAdjust: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Interpersonal Effectiveness vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateInterpersonalPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<InterpersonalEntry[]>([]);
  const [form, setForm] = useState({
    situationOrRelationship: '',
    objectiveOrGoal: '',
    skillUsed: '',
    descriptionOfPractice: '',
    intensityBefore: '',
    intensityAfter: '',
    outcomeOrResponse: '',
    whatWentWell: '',
    whatToAdjust: '',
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
        setMessage('Passphrase required to access your private vault.');
        setLoading(false);
        return;
      }
      try {
        const stored = localStorage.getItem(INTERPERSONAL_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load interpersonal entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: InterpersonalEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(INTERPERSONAL_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrRelationship.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: InterpersonalEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      situationOrRelationship: '',
      objectiveOrGoal: '',
      skillUsed: '',
      descriptionOfPractice: '',
      intensityBefore: '',
      intensityAfter: '',
      outcomeOrResponse: '',
      whatWentWell: '',
      whatToAdjust: '',
      selfCompassionNote: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Delete this entry permanently from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (loading) {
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
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2">Interpersonal Effectiveness</h1>
          <p className="text-gray-400 mt-1">
            Private DBT skill practice for DEAR MAN, GIVE, and FAST: achieving objectives, maintaining relationships, and preserving self-respect.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or relationship</label>
            <textarea
              value={form.situationOrRelationship}
              onChange={(e) => setForm({ ...form, situationOrRelationship: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What interpersonal situation or relationship are you working with?"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Objective or goal</label>
            <textarea
              value={form.objectiveOrGoal}
              onChange={(e) => setForm({ ...form, objectiveOrGoal: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you want to achieve? (e.g., get a need met, set a boundary, ask for something)"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Skill used</label>
            <input
              type="text"
              value={form.skillUsed}
              onChange={(e) => setForm({ ...form, skillUsed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g., DEAR MAN, GIVE, FAST, or combination"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description of practice</label>
            <textarea
              value={form.descriptionOfPractice}
              onChange={(e) => setForm({ ...form, descriptionOfPractice: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How did you apply the skill? What did you say or do?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Anxiety/urge intensity before (1-10)</label>
              <input
                type="text"
                value={form.intensityBefore}
                onChange={(e) => setForm({ ...form, intensityBefore: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="1-10"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity after (1-10)</label>
              <input
                type="text"
                value={form.intensityAfter}
                onChange={(e) => setForm({ ...form, intensityAfter: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                placeholder="1-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or response</label>
            <textarea
              value={form.outcomeOrResponse}
              onChange={(e) => setForm({ ...form, outcomeOrResponse: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What was the other person's response? Did you achieve your objective?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What went well</label>
            <textarea
              value={form.whatWentWell}
              onChange={(e) => setForm({ ...form, whatWentWell: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What parts of the skill practice felt effective?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">What to adjust</label>
            <textarea
              value={form.whatToAdjust}
              onChange={(e) => setForm({ ...form, whatToAdjust: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What would you try differently next time?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="A kind message to yourself about practicing this skill..."
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn about effective communication or self-respect?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Any additional private notes..."
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your practice stays only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 relative">
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 text-sm"
                  aria-label="Delete entry"
                >
                  Delete
                </button>
                <p className="text-xs text-gray-500 mb-2">{entry.date}</p>
                <p className="text-sm mb-1"><span className="text-gray-400">Situation:</span> {entry.situationOrRelationship}</p>
                {entry.objectiveOrGoal && <p className="text-sm mb-1"><span className="text-gray-400">Goal:</span> {entry.objectiveOrGoal}</p>}
                {entry.skillUsed && <p className="text-sm mb-1"><span className="text-gray-400">Skill:</span> {entry.skillUsed}</p>}
                {entry.descriptionOfPractice && <p className="text-sm mb-1"><span className="text-gray-400">Practice:</span> {entry.descriptionOfPractice}</p>}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                )}
                {entry.outcomeOrResponse && <p className="text-sm mb-1"><span className="text-gray-400">Outcome:</span> {entry.outcomeOrResponse}</p>}
                {entry.whatWentWell && <p className="text-sm mb-1"><span className="text-gray-400">Went well:</span> {entry.whatWentWell}</p>}
                {entry.whatToAdjust && <p className="text-sm mb-1"><span className="text-gray-400">Adjust:</span> {entry.whatToAdjust}</p>}
                {entry.selfCompassionNote && <p className="text-sm mb-1"><span className="text-gray-400">Compassion:</span> {entry.selfCompassionNote}</p>}
                {entry.reflection && <p className="text-sm mb-1"><span className="text-gray-400">Reflection:</span> {entry.reflection}</p>}
                {entry.notes && <p className="text-sm"><span className="text-gray-400">Notes:</span> {entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
