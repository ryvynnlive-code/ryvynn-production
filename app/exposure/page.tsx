'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const EXPOSURE_KEY = 'nxx-private-exposure-encrypted';

interface ExposureEntry {
  id: string;
  date: string;
  fearOrSituation: string;
  hierarchyRank: number;
  sudsPlanned: number;
  exposureDescription: string;
  sudsBefore: number;
  sudsDuring: number;
  sudsAfter: number;
  durationMinutes: number;
  whatWasLearned: string;
  nextStep: string;
  notes: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted Exposure Hierarchy vault.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateExposurePage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [entries, setEntries] = useState<ExposureEntry[]>([]);
  const [form, setForm] = useState({
    fearOrSituation: '',
    hierarchyRank: 5,
    sudsPlanned: 50,
    exposureDescription: '',
    sudsBefore: 50,
    sudsDuring: 50,
    sudsAfter: 50,
    durationMinutes: 10,
    whatWasLearned: '',
    nextStep: '',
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
        const stored = localStorage.getItem(EXPOSURE_KEY);
        if (stored) {
          const decrypted = await decrypt(stored, pass);
          const parsed = JSON.parse(decrypted);
          if (Array.isArray(parsed)) {
            setEntries(parsed);
          }
        }
      } catch (e) {
        console.error('Failed to load exposure entries', e);
        setMessage('Could not decrypt existing entries. Passphrase may be incorrect.');
      }
      setLoading(false);
    }
    load();
  }, [user, authLoading]);

  async function saveEntries(updated: ExposureEntry[]) {
    const pass = getOrSetPassphrase();
    if (!pass) return;
    const encrypted = await encrypt(JSON.stringify(updated), pass);
    localStorage.setItem(EXPOSURE_KEY, encrypted);
    setEntries(updated);
  }

  async function addEntry() {
    if (!form.fearOrSituation.trim() || !form.exposureDescription.trim()) return;
    setSaving(true);
    setMessage('');
    const newEntry: ExposureEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      fearOrSituation: form.fearOrSituation.trim(),
      hierarchyRank: form.hierarchyRank,
      sudsPlanned: form.sudsPlanned,
      exposureDescription: form.exposureDescription.trim(),
      sudsBefore: form.sudsBefore,
      sudsDuring: form.sudsDuring,
      sudsAfter: form.sudsAfter,
      durationMinutes: form.durationMinutes,
      whatWasLearned: form.whatWasLearned.trim(),
      nextStep: form.nextStep.trim(),
      notes: form.notes.trim(),
    };
    const updated = [newEntry, ...entries];
    await saveEntries(updated);
    setForm({
      fearOrSituation: '',
      hierarchyRank: 5,
      sudsPlanned: 50,
      exposureDescription: '',
      sudsBefore: 50,
      sudsDuring: 50,
      sudsAfter: 50,
      durationMinutes: 10,
      whatWasLearned: '',
      nextStep: '',
      notes: '',
    });
    setSaving(false);
    setMessage('Exposure entry saved privately on this device.');
    setTimeout(() => setMessage(''), 3000);
  }

  async function deleteEntry(id: string) {
    if (!confirm('Permanently delete this entry from this device?')) return;
    const updated = entries.filter((e) => e.id !== id);
    await saveEntries(updated);
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-ryvynn-cyan text-2xl mb-2">Loading your private vault...</div>
          <p className="text-gray-500 text-sm">Device-only encrypted data</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline text-sm">
            ← Back to Sanctuary
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent">
            Exposure Hierarchy
          </h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 text-sm mb-8 text-center">
          Private fear ladder and exposure log. Plan gradual steps, track SUDS (Subjective Units of Distress), and record what you learn.
          Evidence-based for anxiety, phobias, and avoidance. All data stays encrypted on this device only.
        </p>

        {message && (
          <div className="bg-green-900/30 border border-green-700 text-green-300 text-sm p-3 rounded-lg mb-6 text-center">
            {message}
          </div>
        )}

        {/* Form */}
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 mb-10">
          <h2 className="text-lg font-semibold mb-4">Log an Exposure</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Fear / Situation</label>
              <input
                type="text"
                value={form.fearOrSituation}
                onChange={(e) => setForm({ ...form, fearOrSituation: e.target.value })}
                placeholder="What is the fear or avoided situation?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Hierarchy Rank (1-10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.hierarchyRank}
                  onChange={(e) => setForm({ ...form, hierarchyRank: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Planned SUDS (0-100)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.sudsPlanned}
                  onChange={(e) => setForm({ ...form, sudsPlanned: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Exposure Description</label>
              <textarea
                value={form.exposureDescription}
                onChange={(e) => setForm({ ...form, exposureDescription: e.target.value })}
                placeholder="What exactly did you do or plan to do for this exposure step?"
                rows={3}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">SUDS Before</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.sudsBefore}
                  onChange={(e) => setForm({ ...form, sudsBefore: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">SUDS During</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.sudsDuring}
                  onChange={(e) => setForm({ ...form, sudsDuring: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">SUDS After</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.sudsAfter}
                  onChange={(e) => setForm({ ...form, sudsAfter: Number(e.target.value) })}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">What Was Learned</label>
              <textarea
                value={form.whatWasLearned}
                onChange={(e) => setForm({ ...form, whatWasLearned: e.target.value })}
                placeholder="What did this exposure teach you? Did the feared outcome happen?"
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Next Step</label>
              <input
                type="text"
                value={form.nextStep}
                onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
                placeholder="What is a logical next exposure step?"
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Notes / Reflection (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Any additional observations, barriers, or insights?"
                rows={2}
                className="w-full bg-black border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-ryvynn-cyan outline-none resize-none"
              />
            </div>

            <button
              onClick={addEntry}
              disabled={saving || !form.fearOrSituation.trim() || !form.exposureDescription.trim()}
              className="mt-2 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple text-black font-semibold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition w-full"
            >
              {saving ? 'Saving...' : 'Save Exposure Entry Privately'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Exposure Log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No entries yet. Start with a lower-intensity step. Private and only on this device.</p>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs text-gray-500">{entry.date}</span>
                      <h3 className="font-semibold text-lg text-ryvynn-cyan">{entry.fearOrSituation}</h3>
                      <span className="text-xs text-gray-400">Rank: {entry.hierarchyRank}/10 · Planned SUDS: {entry.sudsPlanned}</span>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-sm text-gray-300 mt-1">{entry.exposureDescription}</p>
                  <div className="grid grid-cols-3 gap-2 text-sm text-gray-300 mt-2">
                    <div>Before: <span className="text-white">{entry.sudsBefore}</span></div>
                    <div>During: <span className="text-white">{entry.sudsDuring}</span></div>
                    <div>After: <span className="text-white">{entry.sudsAfter}</span></div>
                  </div>
                  {entry.whatWasLearned && <p className="text-sm text-gray-400 mt-2"><strong>Learned:</strong> {entry.whatWasLearned}</p>}
                  {entry.nextStep && <p className="text-sm text-gray-400 mt-1"><strong>Next:</strong> {entry.nextStep}</p>}
                  {entry.notes && <p className="text-sm text-gray-400 mt-1 italic">{entry.notes}</p>}
                  <div className="text-xs text-gray-500 mt-2">Duration: {entry.durationMinutes} min</div>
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
