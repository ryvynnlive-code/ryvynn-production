'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const NETWORK_KEY = 'nxx-private-network-encrypted';

interface SupportPerson {
  id: string;
  name: string;
  relationship: string;
  howTheyHelp: string;
  notes: string;
  safeToContactWhen: string;
  date: string;
}

interface NetworkData {
  people: SupportPerson[];
}

const SUGGESTED_ROLES = [
  'Trusted friend',
  'Family member',
  'Therapist or counselor',
  'Sponsor or recovery peer',
  'Crisis line or warm line',
  'Mentor or coach',
  'Spiritual or community support',
];

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Support Network vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateNetworkPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [data, setData] = useState<NetworkData>({ people: [] });
  const [newPerson, setNewPerson] = useState({
    name: '',
    relationship: '',
    howTheyHelp: '',
    notes: '',
    safeToContactWhen: '',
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
      if (typeof window === 'undefined') return;
      const pass = getOrSetPassphrase();
      if (!pass) {
        setLoading(false);
        return;
      }
      const stored = localStorage.getItem(NETWORK_KEY);
      if (stored) {
        try {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted) as NetworkData;
          setData(parsed);
        } catch {
          setMessage('Could not decrypt existing data. Check passphrase or start fresh.');
        }
      }
      setLoading(false);
    }
    if (user) load();
  }, [user]);

  async function saveData(updated: NetworkData) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(NETWORK_KEY, encrypted);
      setData(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Save failed.');
    } finally {
      setSaving(false);
    }
  }

  function addPerson() {
    if (!newPerson.name.trim()) return;
    const person: SupportPerson = {
      id: crypto.randomUUID(),
      name: newPerson.name.trim(),
      relationship: newPerson.relationship.trim(),
      howTheyHelp: newPerson.howTheyHelp.trim(),
      notes: newPerson.notes.trim(),
      safeToContactWhen: newPerson.safeToContactWhen.trim(),
      date: new Date().toISOString(),
    };
    const updated = { people: [person, ...data.people] };
    saveData(updated);
    setNewPerson({ name: '', relationship: '', howTheyHelp: '', notes: '', safeToContactWhen: '' });
  }

  function removePerson(id: string) {
    if (!confirm('Remove this person from your private support network?')) return;
    const updated = { people: data.people.filter(p => p.id !== id) };
    saveData(updated);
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
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
              Support Network
            </h1>
            <p className="text-gray-400 text-sm mt-1">Private device-only list of trusted people and how they help</p>
          </div>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mt-4 p-3 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-300">
            {message}
          </div>
        )}

        {/* Add form */}
        <div className="mt-6 bg-gray-900/50 border border-gray-800 rounded-xl p-5">
          <h2 className="font-semibold mb-4">Add a trusted person</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Name or nickname"
              value={newPerson.name}
              onChange={e => setNewPerson({ ...newPerson, name: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
            <input
              type="text"
              placeholder="Relationship (friend, therapist, sponsor…)"
              value={newPerson.relationship}
              onChange={e => setNewPerson({ ...newPerson, relationship: e.target.value })}
              className="bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
            />
          </div>
          <textarea
            placeholder="How they help / what to reach out about"
            value={newPerson.howTheyHelp}
            onChange={e => setNewPerson({ ...newPerson, howTheyHelp: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-20"
          />
          <input
            type="text"
            placeholder="Safe to contact when… (optional)"
            value={newPerson.safeToContactWhen}
            onChange={e => setNewPerson({ ...newPerson, safeToContactWhen: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none"
          />
          <textarea
            placeholder="Private notes (optional)"
            value={newPerson.notes}
            onChange={e => setNewPerson({ ...newPerson, notes: e.target.value })}
            className="mt-3 w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-sm focus:border-ryvynn-cyan outline-none h-16"
          />
          <button
            onClick={addPerson}
            disabled={saving || !newPerson.name.trim()}
            className="mt-4 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Add to Network'}
          </button>
        </div>

        {/* Suggested roles */}
        <div className="mt-6 text-sm text-gray-500">
          <p className="mb-2">Suggested roles (examples only):</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_ROLES.map(role => (
              <span key={role} className="bg-gray-900 border border-gray-800 px-2 py-1 rounded text-xs">
                {role}
              </span>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="mt-8 space-y-4">
          {data.people.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No people saved yet. Add someone who supports you.</p>
          ) : (
            data.people.map(person => (
              <div key={person.id} className="bg-gray-900/70 border border-gray-800 rounded-xl p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{person.name}</h3>
                    {person.relationship && <p className="text-sm text-ryvynn-cyan">{person.relationship}</p>}
                  </div>
                  <button
                    onClick={() => removePerson(person.id)}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
                {person.howTheyHelp && (
                  <p className="mt-3 text-sm text-gray-300">{person.howTheyHelp}</p>
                )}
                {person.safeToContactWhen && (
                  <p className="mt-2 text-xs text-gray-500">Safe to contact when: {person.safeToContactWhen}</p>
                )}
                {person.notes && (
                  <p className="mt-2 text-sm text-gray-400 italic">{person.notes}</p>
                )}
                <p className="mt-3 text-xs text-gray-600">
                  Added {new Date(person.date).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="mt-10 text-center text-xs text-gray-600">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </div>
      </div>
    </div>
  );
}
