'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RELATIONSHIPS_KEY = 'nxx-private-relationships-encrypted';

interface RelationshipEntry {
  id: string;
  date: string;
  personOrRelationship: string;
  type: string;
  dynamicsOrPattern: string;
  needsOrDesires: string;
  boundaries: string;
  whatHelps: string;
  challenges: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Relationships & Attachment vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateRelationshipsPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<RelationshipEntry[]>([]);
  const [form, setForm] = useState({
    personOrRelationship: '',
    type: 'other',
    dynamicsOrPattern: '',
    needsOrDesires: '',
    boundaries: '',
    whatHelps: '',
    challenges: '',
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
        const stored = localStorage.getItem(RELATIONSHIPS_KEY);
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

  async function saveEntries(updated: RelationshipEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(RELATIONSHIPS_KEY, encrypted);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.personOrRelationship.trim()) {
      setMessage('Please name the person or relationship.');
      return;
    }
    setSaving(true);
    setMessage('');
    const newEntry: RelationshipEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      ...form,
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setEntries(updated);
    setForm({
      personOrRelationship: '',
      type: 'other',
      dynamicsOrPattern: '',
      needsOrDesires: '',
      boundaries: '',
      whatHelps: '',
      challenges: '',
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
          <h1 className="text-3xl font-bold mt-2 mb-1">Relationships & Attachment</h1>
          <p className="text-gray-400 text-sm">
            Private space to reflect on connections, patterns, needs, and boundaries. Stored only on this device with client-side encryption.
          </p>
        </div>

        <PrivacyAssurance />

        <form onSubmit={handleSubmit} className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Person or relationship</label>
              <input
                type="text"
                value={form.personOrRelationship}
                onChange={(e) => setForm({ ...form, personOrRelationship: e.target.value })}
                placeholder="Name, nickname, or label (e.g., partner, parent, close friend)"
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
              >
                <option value="romantic">Romantic / Partner</option>
                <option value="family">Family</option>
                <option value="friend">Friend</option>
                <option value="professional">Professional / Colleague</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Dynamics or pattern</label>
            <textarea
              value={form.dynamicsOrPattern}
              onChange={(e) => setForm({ ...form, dynamicsOrPattern: e.target.value })}
              placeholder="How does this connection usually feel or function? Recurring themes?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Needs or desires</label>
            <textarea
              value={form.needsOrDesires}
              onChange={(e) => setForm({ ...form, needsOrDesires: e.target.value })}
              placeholder="What do you need or want in this relationship?"
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Boundaries</label>
            <textarea
              value={form.boundaries}
              onChange={(e) => setForm({ ...form, boundaries: e.target.value })}
              placeholder="Boundaries you hold or wish to hold here."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">What helps</label>
            <textarea
              value={form.whatHelps}
              onChange={(e) => setForm({ ...form, whatHelps: e.target.value })}
              placeholder="Practices, communication styles, or actions that improve the connection."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Challenges</label>
            <textarea
              value={form.challenges}
              onChange={(e) => setForm({ ...form, challenges: e.target.value })}
              placeholder="Difficulties, triggers, or patterns you are working with."
              rows={2}
              className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ryvynn-purple"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Reflection</label>
            <textarea
              value={form.reflection}
              onChange={(e) => setForm({ ...form, reflection: e.target.value })}
              placeholder="What you are noticing or learning about yourself in this relationship."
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
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-white">{entry.personOrRelationship}</span>
                    <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded capitalize">{entry.type}</span>
                  </div>
                  {entry.dynamicsOrPattern && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Dynamics:</span> {entry.dynamicsOrPattern}
                    </p>
                  )}
                  {entry.needsOrDesires && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Needs:</span> {entry.needsOrDesires}
                    </p>
                  )}
                  {entry.boundaries && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Boundaries:</span> {entry.boundaries}
                    </p>
                  )}
                  {entry.whatHelps && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">What helps:</span> {entry.whatHelps}
                    </p>
                  )}
                  {entry.challenges && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Challenges:</span> {entry.challenges}
                    </p>
                  )}
                  {entry.reflection && (
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="text-gray-500">Reflection:</span> {entry.reflection}
                    </p>
                  )}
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
