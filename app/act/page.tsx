'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const ACT_KEY = 'nxx-private-act-encrypted';

interface ActEntry {
  id: string;
  date: string;
  situationOrContext: string;
  relatedValue: string;
  thoughtToDefuse: string;
  defusionPractice: string;
  feelingToAccept: string;
  acceptanceNote: string;
  presentMomentAnchor: string;
  committedAction: string;
  howItAligns: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Acceptance & Commitment vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateActPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ActEntry[]>([]);
  const [form, setForm] = useState({
    situationOrContext: '',
    relatedValue: '',
    thoughtToDefuse: '',
    defusionPractice: '',
    feelingToAccept: '',
    acceptanceNote: '',
    presentMomentAnchor: '',
    committedAction: '',
    howItAligns: '',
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
        const raw = localStorage.getItem(ACT_KEY);
        if (raw) {
          const decrypted = await decrypt(raw, pass);
          if (decrypted) {
            const parsed = JSON.parse(decrypted);
            setEntries(Array.isArray(parsed) ? parsed : []);
          }
        }
      } catch (e) {
        setMessage('Unable to decrypt existing entries. Passphrase may have changed.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    const pass = getOrSetPassphrase();
    if (!pass) {
      setMessage('Passphrase required.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const newEntry: ActEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(ACT_KEY, encrypted);
      setEntries(updated);
      setForm({
        situationOrContext: '',
        relatedValue: '',
        thoughtToDefuse: '',
        defusionPractice: '',
        feelingToAccept: '',
        acceptanceNote: '',
        presentMomentAnchor: '',
        committedAction: '',
        howItAligns: '',
        reflection: '',
        notes: '',
      });
      setMessage('Entry saved privately on this device.');
    } catch (err) {
      setMessage('Save failed. Please try again.');
    }
    setSaving(false);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const updated = entries.filter((e) => e.id !== id);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(ACT_KEY, encrypted);
      setEntries(updated);
      setMessage('Entry deleted.');
    } catch {
      setMessage('Delete failed.');
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading your private vault...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-gray-400 hover:text-white text-sm">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold">Acceptance & Commitment Vault</h1>
          <div className="w-16" />
        </div>

        <PrivacyAssurance />

        <p className="text-sm text-gray-400 mb-6 text-center">
          Private ACT-inspired practices: defusion, acceptance, present-moment awareness, and values-aligned committed action. Encrypted only on this device.
        </p>

        <form onSubmit={saveEntry} className="space-y-4 bg-gray-900/30 border border-gray-800 rounded-xl p-5 mb-8">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Situation or context</label>
            <textarea
              value={form.situationOrContext}
              onChange={(e) => setForm({ ...form, situationOrContext: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Related value</label>
            <input
              type="text"
              value={form.relatedValue}
              onChange={(e) => setForm({ ...form, relatedValue: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Thought to defuse</label>
            <textarea
              value={form.thoughtToDefuse}
              onChange={(e) => setForm({ ...form, thoughtToDefuse: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Defusion practice used</label>
            <input
              type="text"
              value={form.defusionPractice}
              onChange={(e) => setForm({ ...form, defusionPractice: e.target.value })}
              placeholder="e.g., leaves on a stream, thank the mind, name the thought"
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Feeling to accept</label>
            <input
              type="text"
              value={form.feelingToAccept}
              onChange={(e) => setForm({ ...form, feelingToAccept: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Acceptance note</label>
            <textarea
              value={form.acceptanceNote}
              onChange={(e) => setForm({ ...form, acceptanceNote: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Present-moment anchor</label>
            <input
              type="text"
              value={form.presentMomentAnchor}
              onChange={(e) => setForm({ ...form, presentMomentAnchor: e.target.value })}
              placeholder="breath, body sensation, 5-4-3-2-1, etc."
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Committed action</label>
            <textarea
              value={form.committedAction}
              onChange={(e) => setForm({ ...form, committedAction: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">How it aligns with values</label>
            <input
              type="text"
              value={form.howItAligns}
              onChange={(e) => setForm({ ...form, howItAligns: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-black border border-gray-700 rounded-lg p-3 text-sm focus:border-ryvynn-purple outline-none"
              rows={2}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ryvynn-purple hover:bg-ryvynn-purple/90 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition"
          >
            {saving ? 'Saving...' : 'Save Entry Privately'}
          </button>
        </form>

        {message && (
          <p className="text-center text-sm text-green-400 mb-6">{message}</p>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Entries</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Your ACT practices stay only on this device.</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 text-sm">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-gray-400">{entry.date}</span>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Delete
                  </button>
                </div>
                {entry.situationOrContext && <p><strong className="text-gray-300">Situation:</strong> {entry.situationOrContext}</p>}
                {entry.relatedValue && <p><strong className="text-gray-300">Value:</strong> {entry.relatedValue}</p>}
                {entry.thoughtToDefuse && <p className="mt-1"><strong className="text-gray-300">Thought:</strong> {entry.thoughtToDefuse}</p>}
                {entry.defusionPractice && <p className="mt-1"><strong className="text-gray-300">Defusion:</strong> {entry.defusionPractice}</p>}
                {entry.feelingToAccept && <p className="mt-1"><strong className="text-gray-300">Feeling:</strong> {entry.feelingToAccept}</p>}
                {entry.acceptanceNote && <p className="mt-1"><strong className="text-gray-300">Acceptance:</strong> {entry.acceptanceNote}</p>}
                {entry.presentMomentAnchor && <p className="mt-1"><strong className="text-gray-300">Anchor:</strong> {entry.presentMomentAnchor}</p>}
                {entry.committedAction && <p className="mt-1"><strong className="text-gray-300">Action:</strong> {entry.committedAction}</p>}
                {entry.howItAligns && <p className="mt-1"><strong className="text-gray-300">Alignment:</strong> {entry.howItAligns}</p>}
                {entry.reflection && <p className="mt-1"><strong className="text-gray-300">Reflection:</strong> {entry.reflection}</p>}
                {entry.notes && <p className="mt-1 text-gray-400">{entry.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
