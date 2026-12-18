'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const DISTRESS_KEY = 'nxx-private-distress-encrypted';

interface DistressEntry {
  id: string;
  date: string;
  crisisOrDistress: string;
  skillUsed: string;
  descriptionOfPractice: string;
  intensityBefore: string;
  intensityAfter: string;
  whatHelped: string;
  barriers: string;
  outcomeOrEffect: string;
  selfCompassionNote: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Distress Tolerance vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateDistressTolerancePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<DistressEntry[]>([]);
  const [form, setForm] = useState({
    crisisOrDistress: '',
    skillUsed: '',
    descriptionOfPractice: '',
    intensityBefore: '',
    intensityAfter: '',
    whatHelped: '',
    barriers: '',
    outcomeOrEffect: '',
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
        const stored = localStorage.getItem(DISTRESS_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (err) {
        console.error('Failed to load distress tolerance entries:', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: DistressEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(DISTRESS_KEY, encrypted);
    setEntries(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.crisisOrDistress.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: DistressEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      crisisOrDistress: '',
      skillUsed: '',
      descriptionOfPractice: '',
      intensityBefore: '',
      intensityAfter: '',
      whatHelped: '',
      barriers: '',
      outcomeOrEffect: '',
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
          <h1 className="text-3xl font-bold mt-2">Distress Tolerance</h1>
          <p className="text-gray-400 mt-1">
            Private practice of DBT distress tolerance skills (TIPP, ACCEPTS, IMPROVE the moment, self-soothing, pros & cons) to survive crises without making things worse.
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
            <label className="block text-sm text-gray-400 mb-1">Crisis or distress situation</label>
            <textarea
              value={form.crisisOrDistress}
              onChange={(e) => setForm({ ...form, crisisOrDistress: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What intense emotion, urge, or crisis are you tolerating?"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Skill used</label>
            <input
              type="text"
              value={form.skillUsed}
              onChange={(e) => setForm({ ...form, skillUsed: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="e.g., TIPP (temperature, intense exercise), ACCEPTS, self-soothing with senses, IMPROVE"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Description of practice</label>
            <textarea
              value={form.descriptionOfPractice}
              onChange={(e) => setForm({ ...form, descriptionOfPractice: e.target.value })}
              rows={3}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="How did you practice the skill? What specific steps or actions?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Intensity before (1-10)</label>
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
            <label className="block text-sm text-gray-400 mb-1">What helped</label>
            <textarea
              value={form.whatHelped}
              onChange={(e) => setForm({ ...form, whatHelped: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Which part of the skill or practice was most useful?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Barriers or difficulties</label>
            <textarea
              value={form.barriers}
              onChange={(e) => setForm({ ...form, barriers: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What made it hard to use the skill or stay with the practice?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome or effect</label>
            <textarea
              value={form.outcomeOrEffect}
              onChange={(e) => setForm({ ...form, outcomeOrEffect: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What happened? Did you get through the moment without making things worse?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Self-compassion note</label>
            <textarea
              value={form.selfCompassionNote}
              onChange={(e) => setForm({ ...form, selfCompassionNote: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="A kind message to yourself about this practice"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="What did you learn? How might you use this again?"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              placeholder="Anything else you want to remember"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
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
                <p className="text-sm mb-1"><span className="text-gray-400">Distress:</span> {entry.crisisOrDistress}</p>
                {entry.skillUsed && <p className="text-sm mb-1"><span className="text-gray-400">Skill:</span> {entry.skillUsed}</p>}
                {entry.descriptionOfPractice && <p className="text-sm mb-1"><span className="text-gray-400">Practice:</span> {entry.descriptionOfPractice}</p>}
                {(entry.intensityBefore || entry.intensityAfter) && (
                  <p className="text-sm mb-1"><span className="text-gray-400">Intensity:</span> {entry.intensityBefore || '?'} → {entry.intensityAfter || '?'}</p>
                )}
                {entry.whatHelped && <p className="text-sm mb-1"><span className="text-gray-400">Helped:</span> {entry.whatHelped}</p>}
                {entry.barriers && <p className="text-sm mb-1"><span className="text-gray-400">Barriers:</span> {entry.barriers}</p>}
                {entry.outcomeOrEffect && <p className="text-sm mb-1"><span className="text-gray-400">Outcome:</span> {entry.outcomeOrEffect}</p>}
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
