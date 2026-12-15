'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const RELAPSE_KEY = 'nxx-private-relapse-encrypted';

interface RelapseEntry {
  id: string;
  date: string;
  warningSign: string;
  highRiskSituation: string;
  riskLevel: number;
  copingResponse: string;
  supportAction: string;
  personalWhy: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Relapse Prevention vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateRelapsePreventionPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<RelapseEntry[]>([]);
  const [form, setForm] = useState({
    warningSign: '',
    highRiskSituation: '',
    riskLevel: 5,
    copingResponse: '',
    supportAction: '',
    personalWhy: '',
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
        const stored = localStorage.getItem(RELAPSE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        setMessage('Could not decrypt existing data. Check your passphrase.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: RelapseEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    setSaving(true);
    try {
      const encrypted = await encrypt(JSON.stringify(updated), pass);
      localStorage.setItem(RELAPSE_KEY, encrypted);
      setEntries(updated);
      setMessage('Saved privately on this device.');
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Could not save. Please try again.');
    }
    setSaving(false);
  }

  async function addEntry() {
    if (!form.warningSign.trim() && !form.highRiskSituation.trim()) return;
    const entry: RelapseEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      warningSign: form.warningSign.trim(),
      highRiskSituation: form.highRiskSituation.trim(),
      riskLevel: form.riskLevel,
      copingResponse: form.copingResponse.trim(),
      supportAction: form.supportAction.trim(),
      personalWhy: form.personalWhy.trim(),
      notes: form.notes.trim(),
    };
    const updated = [entry, ...entries].slice(0, 150);
    await saveEntries(updated);
    setForm({
      warningSign: '',
      highRiskSituation: '',
      riskLevel: 5,
      copingResponse: '',
      supportAction: '',
      personalWhy: '',
      notes: '',
    });
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently remove this prevention entry from this device?')) return;
    const updated = entries.filter(e => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ryvynn-cyan mx-auto mb-4"></div>
          <p>Loading your private vault...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
              Relapse Prevention
            </h1>
            <p className="text-gray-400 mt-1">Private plan for warning signs, high-risk situations, and responses — device only</p>
          </div>
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Dashboard
          </Link>
        </div>

        <PrivacyAssurance />

        {message && (
          <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-ryvynn-cyan/30 text-sm text-center">
            {message}
          </div>
        )}

        {/* Add form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Add a Prevention Entry</h2>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Early warning sign *</label>
              <input
                type="text"
                value={form.warningSign}
                onChange={(e) => setForm({ ...form, warningSign: e.target.value })}
                placeholder="e.g. isolating, skipping meals, increased irritability, specific thoughts"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">High-risk situation or trigger</label>
              <input
                type="text"
                value={form.highRiskSituation}
                onChange={(e) => setForm({ ...form, highRiskSituation: e.target.value })}
                placeholder="certain people, places, times of day, emotions, events..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Risk level if unaddressed (1-10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={form.riskLevel}
                onChange={(e) => setForm({ ...form, riskLevel: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="text-center text-sm text-ryvynn-cyan">{form.riskLevel}</div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Coping response I will use</label>
              <textarea
                value={form.copingResponse}
                onChange={(e) => setForm({ ...form, copingResponse: e.target.value })}
                rows={2}
                placeholder="specific action, skill, delay tactic, environment change..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Support action or person to contact</label>
              <input
                type="text"
                value={form.supportAction}
                onChange={(e) => setForm({ ...form, supportAction: e.target.value })}
                placeholder="text a trusted person, call, go to a safe place..."
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Personal why / motivation</label>
              <textarea
                value={form.personalWhy}
                onChange={(e) => setForm({ ...form, personalWhy: e.target.value })}
                rows={2}
                placeholder="What matters most that I want to protect?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Additional notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                placeholder="Anything else that helps me remember this plan"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 focus:border-ryvynn-cyan outline-none"
              />
            </div>
            <button
              onClick={addEntry}
              disabled={saving || (!form.warningSign.trim() && !form.highRiskSituation.trim())}
              className="bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 transition"
            >
              {saving ? 'Saving...' : 'Save Prevention Entry Privately'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Prevention Plan ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Begin building your private plan one warning sign at a time.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-semibold text-lg text-ryvynn-cyan">{entry.warningSign || entry.highRiskSituation}</h3>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  {entry.highRiskSituation && entry.warningSign && <p className="text-sm text-gray-300"><span className="text-gray-500">High-risk:</span> {entry.highRiskSituation}</p>}
                  <p className="text-sm text-gray-300"><span className="text-gray-500">Risk level:</span> {entry.riskLevel}/10</p>
                  {entry.copingResponse && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Coping response:</span> {entry.copingResponse}</p>}
                  {entry.supportAction && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Support action:</span> {entry.supportAction}</p>}
                  {entry.personalWhy && <p className="text-sm text-gray-300 mt-1"><span className="text-gray-500">Why:</span> {entry.personalWhy}</p>}
                  {entry.notes && <p className="text-sm text-gray-400 mt-1 italic">{entry.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 text-center text-xs text-gray-600">
          All data is encrypted with your device-only passphrase and never leaves this browser.
        </div>
      </div>
    </div>
  );
}
