'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const HEALTHY_ADULT_KEY = 'nxx-private-healthy-adult-encrypted';

interface HealthyAdultEntry {
  id: string;
  date: string;
  situationOrModeActivated: string;
  vulnerablePartOrNeed: string;
  healthyAdultResponse: string;
  nurturingOrProtectiveAction: string;
  evidenceOfCapacity: string;
  selfCompassionOffered: string;
  boundaryOrLimitSet: string;
  howItFelt: string;
  reflection: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Healthy Adult vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateHealthyAdultPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<HealthyAdultEntry[]>([]);
  const [form, setForm] = useState({
    situationOrModeActivated: '',
    vulnerablePartOrNeed: '',
    healthyAdultResponse: '',
    nurturingOrProtectiveAction: '',
    evidenceOfCapacity: '',
    selfCompassionOffered: '',
    boundaryOrLimitSet: '',
    howItFelt: '',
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
        const raw = localStorage.getItem(HEALTHY_ADULT_KEY);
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
      const newEntry: HealthyAdultEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        ...form,
      };
      const updated = [newEntry, ...entries];
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(HEALTHY_ADULT_KEY, encrypted);
      setEntries(updated);
      setForm({
        situationOrModeActivated: '',
        vulnerablePartOrNeed: '',
        healthyAdultResponse: '',
        nurturingOrProtectiveAction: '',
        evidenceOfCapacity: '',
        selfCompassionOffered: '',
        boundaryOrLimitSet: '',
        howItFelt: '',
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
      localStorage.setItem(HEALTHY_ADULT_KEY, encrypted);
      setEntries(updated);
      setMessage('Entry deleted.');
    } catch {
      setMessage('Delete failed.');
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🛡️</div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
        </div>

        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🛡️</div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-2">
            Healthy Adult Strengthening
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Private device-only vault for practicing and strengthening your Healthy Adult mode. 
            All entries are encrypted with your passphrase and never leave this device.
          </p>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className={`mb-6 p-4 rounded-xl text-center ${
            message.includes('saved') || message.includes('deleted')
              ? 'bg-green-900/30 border border-green-700 text-green-300'
              : 'bg-amber-900/30 border border-amber-700 text-amber-300'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={saveEntry} className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-5 text-white">New Healthy Adult Entry</h2>
          
          <div className="grid gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Situation or mode that activated</label>
              <input
                type="text"
                value={form.situationOrModeActivated}
                onChange={(e) => setForm({ ...form, situationOrModeActivated: e.target.value })}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="What triggered the need for Healthy Adult?"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Vulnerable part or need present</label>
              <textarea
                value={form.vulnerablePartOrNeed}
                onChange={(e) => setForm({ ...form, vulnerablePartOrNeed: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="What part or need showed up?"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Healthy Adult response</label>
              <textarea
                value={form.healthyAdultResponse}
                onChange={(e) => setForm({ ...form, healthyAdultResponse: e.target.value })}
                rows={3}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="How did (or could) your Healthy Adult respond?"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Nurturing or protective action taken</label>
              <textarea
                value={form.nurturingOrProtectiveAction}
                onChange={(e) => setForm({ ...form, nurturingOrProtectiveAction: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Evidence of capacity / past successes</label>
              <textarea
                value={form.evidenceOfCapacity}
                onChange={(e) => setForm({ ...form, evidenceOfCapacity: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="Times you have handled something similar with strength or care"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Self-compassion offered</label>
              <textarea
                value={form.selfCompassionOffered}
                onChange={(e) => setForm({ ...form, selfCompassionOffered: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Boundary or limit set</label>
              <input
                type="text"
                value={form.boundaryOrLimitSet}
                onChange={(e) => setForm({ ...form, boundaryOrLimitSet: e.target.value })}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">How it felt</label>
              <input
                type="text"
                value={form.howItFelt}
                onChange={(e) => setForm({ ...form, howItFelt: e.target.value })}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
                placeholder="After responding as Healthy Adult"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Reflection</label>
              <textarea
                value={form.reflection}
                onChange={(e) => setForm({ ...form, reflection: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="w-full bg-black/50 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving privately...' : 'Save Entry Privately'}
          </button>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Healthy Adult Entries ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Your first practice will appear here, encrypted on this device only.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm text-ryvynn-cyan">{entry.date}</span>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.situationOrModeActivated && (
                    <p className="mb-2"><span className="text-gray-500 text-sm">Situation:</span> {entry.situationOrModeActivated}</p>
                  )}
                  {entry.healthyAdultResponse && (
                    <p className="mb-2"><span className="text-gray-500 text-sm">Healthy Adult response:</span> {entry.healthyAdultResponse}</p>
                  )}
                  {entry.nurturingOrProtectiveAction && (
                    <p className="mb-2"><span className="text-gray-500 text-sm">Action:</span> {entry.nurturingOrProtectiveAction}</p>
                  )}
                  {entry.reflection && (
                    <p className="text-gray-300 text-sm mt-2">{entry.reflection}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
