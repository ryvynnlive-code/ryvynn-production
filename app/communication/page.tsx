'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const COMMUNICATION_KEY = 'nxx-private-communication-encrypted';

interface CommunicationEntry {
  id: string;
  date: string;
  situationOrContext: string;
  personOrRelationship: string;
  whatIWantedToCommunicate: string;
  whatIActuallySaidOrDid: string;
  emotionsBefore: string;
  emotionsDuring: string;
  emotionsAfter: string;
  outcome: string;
  whatIWouldDoDifferently: string;
  skillsPracticed: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Communication & Conflict vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateCommunicationPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<CommunicationEntry[]>([]);
  const [form, setForm] = useState({
    situationOrContext: '',
    personOrRelationship: '',
    whatIWantedToCommunicate: '',
    whatIActuallySaidOrDid: '',
    emotionsBefore: '',
    emotionsDuring: '',
    emotionsAfter: '',
    outcome: '',
    whatIWouldDoDifferently: '',
    skillsPracticed: '',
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
        const stored = localStorage.getItem(COMMUNICATION_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          setEntries(JSON.parse(decrypted));
        }
      } catch (err) {
        console.error('Decrypt failed', err);
        setMessage('Could not decrypt vault. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: CommunicationEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(COMMUNICATION_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.situationOrContext.trim()) {
      setMessage('Please describe the situation or context.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: CommunicationEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      situationOrContext: '',
      personOrRelationship: '',
      whatIWantedToCommunicate: '',
      whatIActuallySaidOrDid: '',
      emotionsBefore: '',
      emotionsDuring: '',
      emotionsAfter: '',
      outcome: '',
      whatIWouldDoDifferently: '',
      skillsPracticed: '',
      reflection: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device? This cannot be undone.')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
    setEntries(updated);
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
          <Link href="/dashboard" className="text-ryvynn-purple hover:underline text-sm">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mt-2 mb-1">Communication & Conflict</h1>
          <p className="text-gray-400 text-sm">
            Private space to reflect on conversations, conflicts, and what you wish to express. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              placeholder="What was happening? Where and when?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Person or relationship</label>
            <input
              type="text"
              value={form.personOrRelationship}
              onChange={(e) => setForm({ ...form, personOrRelationship: e.target.value })}
              placeholder="Who was involved?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I wanted to communicate</label>
            <textarea
              value={form.whatIWantedToCommunicate}
              onChange={(e) => setForm({ ...form, whatIWantedToCommunicate: e.target.value })}
              placeholder="What was the core message or need?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I actually said or did</label>
            <textarea
              value={form.whatIActuallySaidOrDid}
              onChange={(e) => setForm({ ...form, whatIActuallySaidOrDid: e.target.value })}
              placeholder="What happened in the moment?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions before</label>
              <input
                type="text"
                value={form.emotionsBefore}
                onChange={(e) => setForm({ ...form, emotionsBefore: e.target.value })}
                placeholder="e.g. anxious, frustrated"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions during</label>
              <input
                type="text"
                value={form.emotionsDuring}
                onChange={(e) => setForm({ ...form, emotionsDuring: e.target.value })}
                placeholder="e.g. overwhelmed, shut down"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Emotions after</label>
              <input
                type="text"
                value={form.emotionsAfter}
                onChange={(e) => setForm({ ...form, emotionsAfter: e.target.value })}
                placeholder="e.g. regretful, relieved"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Outcome</label>
            <textarea
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              placeholder="How did it land? What was the result?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What I would do differently</label>
            <textarea
              value={form.whatIWouldDoDifferently}
              onChange={(e) => setForm({ ...form, whatIWouldDoDifferently: e.target.value })}
              placeholder="One thing to try next time."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Skills practiced</label>
            <input
              type="text"
              value={form.skillsPracticed}
              onChange={(e) => setForm({ ...form, skillsPracticed: e.target.value })}
              placeholder="e.g. I-statements, pause, active listening, DEAR MAN"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What are you noticing about your communication patterns?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional additional notes."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save privately'}
          </button>
          {message && <p className="text-sm text-center text-gray-300">{message}</p>}
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your reflections stay only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-gray-500">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  <h3 className="font-medium text-white mb-1">{entry.situationOrContext}</h3>
                  {entry.personOrRelationship && (
                    <p className="text-sm text-gray-400 mb-2">With: {entry.personOrRelationship}</p>
                  )}
                  {entry.whatIWantedToCommunicate && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Wanted:</span> {entry.whatIWantedToCommunicate}</p>
                  )}
                  {entry.whatIActuallySaidOrDid && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Actually:</span> {entry.whatIActuallySaidOrDid}</p>
                  )}
                  {(entry.emotionsBefore || entry.emotionsDuring || entry.emotionsAfter) && (
                    <p className="text-xs text-gray-500 mb-2">
                      Emotions: {entry.emotionsBefore || '—'} → {entry.emotionsDuring || '—'} → {entry.emotionsAfter || '—'}
                    </p>
                  )}
                  {entry.outcome && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Outcome:</span> {entry.outcome}</p>}
                  {entry.whatIWouldDoDifferently && (
                    <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Differently:</span> {entry.whatIWouldDoDifferently}</p>
                  )}
                  {entry.skillsPracticed && (
                    <p className="text-sm text-gray-400 mb-1">Skills: {entry.skillsPracticed}</p>
                  )}
                  {entry.reflection && <p className="text-sm text-gray-300 mt-2">{entry.reflection}</p>}
                  {entry.notes && <p className="text-xs text-gray-500 mt-2">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
