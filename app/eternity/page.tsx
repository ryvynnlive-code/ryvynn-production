'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { encrypt } from '@/lib/encryption';
import { useI18n } from '@/contexts/I18nContext';

interface EternityMessage {
  id: string;
  encrypted_message: string;
  trigger_condition: 'death' | 'date' | 'bloodline';
  recipient_info?: string | null;
  created_at: string;
}

const PASSPHRASE_KEY = 'nxx-private-passphrase';

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your Eternity messages.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim().length >= 8) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function EternityPage() {
  const { user, session, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tf } = useI18n();
  const [messages, setMessages] = useState<EternityMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);

  const [newMessage, setNewMessage] = useState('');
  const [triggerCondition, setTriggerCondition] = useState<'death' | 'date' | 'bloodline'>('death');
  const [triggerDate, setTriggerDate] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && session) loadMessages();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, session]);

  const getAuthHeaders = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
    return headers;
  };

  const loadMessages = async () => {
    if (!user || !session) return;
    try {
      const response = await fetch('/api/eternity', {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to load messages');
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!newMessage.trim() || !user || !session || writing) return;
    if (triggerCondition === 'date' && !triggerDate) {
      alert(tf('eternityTriggerDateLabel'));
      return;
    }
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      alert('A passphrase is required to seal your message. It stays only on this device.');
      return;
    }

    setWriting(true);

    try {
      const encrypted = await encrypt(newMessage, passphrase);

      const response = await fetch('/api/eternity', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          encryptedMessage: encrypted,
          triggerCondition,
          recipientInfo: triggerCondition === 'date' ? triggerDate : null,
        }),
      });

      if (!response.ok) throw new Error('Failed to save message');

      const data = await response.json();
      alert(`✨ ${tf('eternitySealedMessages')}! +${data.tokensEarned || 5} 🔥`);

      setNewMessage('');
      setTriggerDate('');
      loadMessages();
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setWriting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🌌</div>
          <p className="text-gray-400">{tf('eternityLoading')}</p>
        </div>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan bg-clip-text text-transparent mb-2">
            🌌 {tf('eternityTitle')}
          </h1>
          <p className="text-gray-400">{tf('eternitySubtitle')}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Create New Message */}
          <div>
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-purple rounded-2xl p-6 shadow-[0_0_30px_rgba(139,92,246,0.2)]">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span>✨</span>
                {tf('eternityNewMessage')}
              </h2>

              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={tf('eternityContentPlaceholder')}
                rows={10}
                className="w-full bg-black border-2 border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-ryvynn-purple resize-none mb-4"
                disabled={writing}
              />

              <div className="mb-4">
                <label className="block text-sm font-bold text-white mb-2">
                  {tf('eternityTriggerCondition')}
                </label>
                <select
                  value={triggerCondition}
                  onChange={(e) => setTriggerCondition(e.target.value as 'death' | 'date' | 'bloodline')}
                  className="w-full bg-black border-2 border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-ryvynn-purple"
                  disabled={writing}
                >
                  <option value="death">{tf('eternityTriggerDeath')}</option>
                  <option value="date">{tf('eternityTriggerDate')}</option>
                  <option value="bloodline">{tf('eternityTriggerBloodline')}</option>
                </select>
              </div>

              {triggerCondition === 'date' && (
                <div className="mb-4">
                  <label className="block text-sm font-bold text-white mb-2">
                    {tf('eternityTriggerDateLabel')}
                  </label>
                  <input
                    type="date"
                    value={triggerDate}
                    onChange={(e) => setTriggerDate(e.target.value)}
                    className="w-full bg-black border-2 border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-ryvynn-purple"
                    disabled={writing}
                  />
                </div>
              )}

              <button
                onClick={handleSave}
                disabled={writing || !newMessage.trim()}
                className="w-full py-4 bg-gradient-to-r from-ryvynn-purple to-ryvynn-cyan rounded-xl font-bold text-white hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]"
              >
                {writing ? tf('eternityEncrypting') : tf('eternitySealButton')}
              </button>

              <div className="mt-4 p-3 bg-ryvynn-purple/10 border border-ryvynn-purple/30 rounded-lg">
                <p className="text-xs text-gray-400 flex items-center gap-2">
                  <span>🔒</span>
                  <span>Sealed with your device-only passphrase. Server never receives the key.</span>
                </p>
              </div>
            </div>
          </div>

          {/* Saved Messages */}
          <div>
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-gray-800 rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span>💎</span>
                {tf('eternitySealedMessages')} ({messages.length})
              </h2>

              {messages.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>{tf('eternityNoMessages')}</p>
                  <p className="text-sm mt-2">{tf('eternityNoMessagesSub')}</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {messages.map((msg) => {
                    const isDate = msg.trigger_condition === 'date';
                    const unlockDate = isDate && msg.recipient_info ? new Date(msg.recipient_info) : null;
                    const daysUntil = unlockDate ? Math.ceil((unlockDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
                    const isUnlocked = daysUntil !== null && daysUntil <= 0;

                    return (
                      <div
                        key={msg.id}
                        className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-ryvynn-purple">
                            {msg.trigger_condition === 'death' && 'On death / unavailable'}
                            {msg.trigger_condition === 'date' && (unlockDate ? `📅 Unlocks ${unlockDate.toLocaleDateString()}` : '📅 Date trigger')}
                            {msg.trigger_condition === 'bloodline' && 'Bloodline / descendants'}
                          </span>
                          <span className={`text-xs ${isUnlocked ? 'text-green-400' : 'text-gray-500'}`}>
                            {isDate ? (isUnlocked ? 'Unlock window open' : daysUntil !== null ? `${daysUntil} days` : 'Locked') : 'Locked'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Sealed: {new Date(msg.created_at).toLocaleDateString()}
                        </p>
                        {isDate && unlockDate && (
                          <p className="text-xs text-gray-400 mt-1">
                            {isUnlocked 
                              ? 'The unlock date has passed. Decrypt client-side with your passphrase when ready.' 
                              : `Time-locked until ${unlockDate.toLocaleDateString()}. Content remains encrypted.`}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* How It Works */}
            <div className="mt-6 p-4 bg-gray-900/30 border border-gray-800 rounded-xl">
              <h3 className="font-bold text-ryvynn-purple mb-2">{tf('eternityHowTitle')}</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• {tf('eternityHow1')}</li>
                <li>• <strong>{tf('eternityHow2')}</strong></li>
                <li>• <strong>{tf('eternityHow3')}</strong></li>
                <li>• <strong>{tf('eternityHow4')}</strong></li>
                <li>• {tf('eternityHow5')}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Feature Showcase */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-5xl mb-3">💌</div>
            <h3 className="font-bold text-white mb-2">{tf('eternityCard1Title')}</h3>
            <p className="text-sm text-gray-400">{tf('eternityCard1Desc')}</p>
          </div>

          <div className="bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-5xl mb-3">🎂</div>
            <h3 className="font-bold text-white mb-2">{tf('eternityCard2Title')}</h3>
            <p className="text-sm text-gray-400">{tf('eternityCard2Desc')}</p>
          </div>

          <div className="bg-gradient-to-br from-gray-900/50 to-black border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-5xl mb-3">📜</div>
            <h3 className="font-bold text-white mb-2">{tf('eternityCard3Title')}</h3>
            <p className="text-sm text-gray-400">{tf('eternityCard3Desc')}</p>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="mt-6 p-4 bg-ryvynn-purple/10 border-2 border-ryvynn-purple/30 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-3xl">🔐</span>
            <div>
              <h3 className="font-bold text-ryvynn-purple mb-1">{tf('eternityZeroTitle')}</h3>
              <p className="text-sm text-gray-400">Messages sealed with a device-only passphrase. Server never receives encryption material.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
