'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const IDENTITY_KEY = 'nxx-private-identity-encrypted';

interface IdentityEntry {
  id: string;
  date: string;
  identityOrRole: string;
  description: string;
  strengthsInThis: string;
  challengesOrTensions: string;
  valuesItServes: string;
  howItFeelsNow: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Identity & Self-Concept vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateIdentityPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<IdentityEntry[]>([]);
  const [form, setForm] = useState({
    identityOrRole: '',
    description: '',
    strengthsInThis: '',
    challengesOrTensions: '',
    valuesItServes: '',
    howItFeelsNow: '',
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
        const stored = localStorage.getItem(IDENTITY_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load identity entries', e);
        setMessage('Could not decrypt existing entries. Passphrase may be incorrect.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: IdentityEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(IDENTITY_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.identityOrRole.trim()) {
      setMessage('Please name this identity or role.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: IdentityEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      identityOrRole: '',
      description: '',
      strengthsInThis: '',
      challengesOrTensions: '',
      valuesItServes: '',
      howItFeelsNow: '',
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
        <p className="text-gray-400">Loading your private space...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-2xl font-bold mt-2">Identity & Self-Concept</h1>
          <p className="text-gray-400 text-sm mt-1">
            Private space to explore the many parts of who you are. Device-only encryption. Nothing leaves this browser.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-700 text-sm text-center">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5 mb-8 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Identity or Role</label>
            <input
              type="text"
              value={form.identityOrRole}
              onChange={(e) => setForm({ ...form, identityOrRole: e.target.value })}
              placeholder="e.g. Parent, Professional, Survivor, Creative self, Inner child..."
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="How does this part of you show up? What does it mean to you?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Strengths in this identity</label>
            <textarea
              value={form.strengthsInThis}
              onChange={(e) => setForm({ ...form, strengthsInThis: e.target.value })}
              placeholder="What strengths, skills, or gifts does this part bring?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenges or tensions</label>
            <textarea
              value={form.challengesOrTensions}
              onChange={(e) => setForm({ ...form, challengesOrTensions: e.target.value })}
              placeholder="Where does this identity feel strained, conflicting, or difficult?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Values it serves</label>
            <input
              type="text"
              value={form.valuesItServes}
              onChange={(e) => setForm({ ...form, valuesItServes: e.target.value })}
              placeholder="Which of your core values does this identity honor?"
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">How it feels now</label>
            <textarea
              value={form.howItFeelsNow}
              onChange={(e) => setForm({ ...form, howItFeelsNow: e.target.value })}
              placeholder="Right now, how connected, distant, proud, or conflicted do you feel with this part?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What would you like this part of yourself to know? Any shifts you notice?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything else you want to keep private here."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Saving...' : 'Save Privately'}
            </button>
          </div>
        </form>

        {/* Entries List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Private Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No entries yet. This space is yours alone.</p>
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
                  <h3 className="font-medium text-white mb-2">{entry.identityOrRole}</h3>
                  {entry.description && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Description:</span> {entry.description}</p>}
                  {entry.strengthsInThis && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Strengths:</span> {entry.strengthsInThis}</p>}
                  {entry.challengesOrTensions && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Challenges:</span> {entry.challengesOrTensions}</p>}
                  {entry.valuesItServes && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Values:</span> {entry.valuesItServes}</p>}
                  {entry.howItFeelsNow && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Feels now:</span> {entry.howItFeelsNow}</p>}
                  {entry.reflection && <p className="text-sm text-gray-300 mb-1"><span className="text-gray-500">Reflection:</span> {entry.reflection}</p>}
                  {entry.notes && <p className="text-sm text-gray-400 mt-2 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
