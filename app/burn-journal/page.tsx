'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { BurnOnExit } from '@/components/BurnOnExit';

export default function BurnJournalPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [passcode, setPasscode] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mode, setMode] = useState<'set' | 'enter' | 'ready'>('set');
  const [burning, setBurning] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/');
  }, [user, authLoading, router]);

  const handleBurn = async () => {
    if (!user || !passcode) return;
    if (passcode !== confirm && mode === 'set') {
      setMessage('Passcodes do not match.');
      return;
    }
    setBurning(true);
    setMessage('Burning everything…');

    try {
      await fetch(`/api/journal?userId=${user.id}`, { method: 'DELETE' });
      await fetch(`/api/improvement-log?userId=${user.id}`, { method: 'DELETE' });

      setMessage('Everything has been burned. Nothing remains.');
      setTimeout(() => {
        setPasscode('');
        setConfirm('');
        setBurning(false);
        router.push('/journal');
      }, 3000);
    } catch {
      setMessage('Burn failed. Try again.');
      setBurning(false);
    }
  };

  if (authLoading) return <main className="min-h-screen flex items-center justify-center"><div className="text-6xl">🔥</div></main>;

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-gray-900/50 border border-red-900/50 rounded-2xl p-8 text-center">
        <div className="text-6xl mb-4">🔥</div>
        <h1 className="text-2xl font-bold text-red-400 mb-2">Burn Journal</h1>
        <p className="text-gray-400 text-sm mb-6">
          Separate passcode. When entered correctly, every journal entry and improvement log is permanently destroyed. This cannot be undone.
        </p>

        {mode === 'set' ? (
          <>
            <input
              type="password"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              placeholder="Set burn passcode"
              className="w-full mb-3 bg-black border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-red-500"
            />
            <input
              type="password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Confirm burn passcode"
              className="w-full mb-4 bg-black border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-red-500"
            />
            <button
              onClick={() => { if (passcode && passcode === confirm) setMode('ready'); else setMessage('Passcodes must match'); }}
              className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-xl font-bold"
            >
              Set Burn Passcode
            </button>
          </>
        ) : (
          <>
            <input
              type="password"
              value={passcode}
              onChange={e => setPasscode(e.target.value)}
              placeholder="Enter burn passcode"
              className="w-full mb-4 bg-black border border-red-700 rounded-xl px-4 py-3 text-white outline-none focus:border-red-500"
            />
            <button
              onClick={handleBurn}
              disabled={burning || !passcode}
              className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-xl font-bold disabled:opacity-50"
            >
              {burning ? 'Burning…' : 'Burn Everything'}
            </button>
          </>
        )}

        {message && <p className="mt-4 text-sm text-red-300">{message}</p>}

        <BurnOnExit triggerBurn={burning} onComplete={() => {}} />
      </div>
    </main>
  );
}
