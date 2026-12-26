'use client';
import PrivacyAssurance from '@/components/PrivacyAssurance';

import { useState, useEffect } from 'react';
import { useI18n } from '@/contexts/I18nContext';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SanctuaryExit from '@/components/SanctuaryExit';
import { GrowingAvatar } from '@/components/GrowingAvatar';

interface TokenData {
  balance: number;
  streak: number;
  lastCheckIn: string;
  transactions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
    created_at: string;
  }>;
}

export default function DashboardPage() {
  const { tf } = useI18n();
  const { user, session, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tokenData, setTokenData] = useState<TokenData | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [showExit, setShowExit] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const loadTokenData = async () => {
      try {
        const token = session?.access_token;
        if (!token) throw new Error('No session');
        const response = await fetch('/api/tokens', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('Failed to load tokens');
        const data = await response.json();
        setTokenData(data);
      } catch (error) {
        console.error('Error loading token data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTokenData();
  }, [user, session]);

  const handleCheckIn = async () => {
    if (!user || checkingIn) return;
    setCheckingIn(true);

    try {
      const token = session?.access_token;
      if (!token) throw new Error('No session');
      const response = await fetch('/api/tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      if (!response.ok) throw new Error('Check-in failed');

      const data = await response.json();
      setTokenData(data);
      alert(`✨ ${tf('tokenCheckInBtn')} +${data.tokensEarned} 🔥`);
    } catch (error) {
      console.error('Check-in error:', error);
    } finally {
      setCheckingIn(false);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🔥</div>
          <p className="text-gray-400">{tf('dashboardLoading')}</p>
        </div>
      </main>
    );
  }

  if (!user || !tokenData) return null;

  const canCheckIn = tokenData.lastCheckIn
    ? new Date(tokenData.lastCheckIn).toDateString() !== new Date().toDateString()
    : true;

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <PrivacyAssurance />
        {/* Avatar + header */}
        <div className="mb-8 flex items-start gap-6 flex-wrap">
          <GrowingAvatar
            streakDays={tokenData.streak}
            tokens={tokenData.balance}
            size={100}
            showLabel
          />
          <div className="pt-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple bg-clip-text text-transparent mb-1">
              {tf('dashboardTitle')}
            </h1>
            <p className="text-gray-400 text-sm">{tf('dashboardSubtitle')}</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Soul Tokens */}
          <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-purple rounded-2xl p-6 shadow-[0_0_30px_rgba(139,92,246,0.3)]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">🔥</span>
              <span className="text-xs text-gray-500">{tf('tokenBalance')}</span>
            </div>
            <div className="text-5xl font-black text-ryvynn-purple mb-2">
              {tokenData.balance}
            </div>
            <p className="text-sm text-gray-400">{tf('soulTokensLabel')}</p>
          </div>

          {/* Streak */}
          <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-ryvynn-cyan rounded-2xl p-6 shadow-[0_0_30px_rgba(0,217,255,0.3)]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">⚡</span>
              <span className="text-xs text-gray-500">{tf('tokenStreak')}</span>
            </div>
            <div className="text-5xl font-black text-ryvynn-cyan mb-2">
              {tokenData.streak}
            </div>
            <p className="text-sm text-gray-400">{tf('tokenDayStreak')}</p>
          </div>

          {/* Daily Check-In */}
          <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl">✨</span>
              <span className="text-xs text-gray-500">{tf('tokenCheckIn')}</span>
            </div>
            {canCheckIn ? (
              <button
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="w-full py-3 bg-gradient-to-r from-ryvynn-cyan to-ryvynn-purple rounded-xl font-bold text-white hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
              >
                {checkingIn ? tf('tokenCheckingIn') : tf('tokenCheckInBtn')}
              </button>
            ) : (
              <div className="text-center py-3 text-gray-500">
                {tf('tokenCheckInDone')}
              </div>
            )}
            <p className="text-xs text-gray-500 mt-2 text-center">{tf('tokenEarnDaily')}</p>
          </div>
        </div>

        {/* Privacy Assurance */}
        <div className="mb-6 p-4 bg-gray-900/30 border border-gray-800 rounded-xl text-center">
          <p className="text-xs text-gray-500 tracking-wide">
            All personal content is encrypted client-side with your passphrase. Nothing is readable by NxX or anyone else. Your sanctuary remains private.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-4 mb-8">
          <Link
            href="/guardian"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">{tf('actionGuardian')}</h3>
            <p className="text-xs text-gray-500">{tf('actionGuardianSub')}</p>
          </Link>

          <Link
            href="/journal"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📔</div>
            <h3 className="font-bold text-white text-sm mb-1">{tf('actionJournal')}</h3>
            <p className="text-xs text-gray-500">{tf('actionJournalSub')}</p>
          </Link>

          <Link
            href="/eternity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌌</div>
            <h3 className="font-bold text-white text-sm mb-1">{tf('actionEternity')}</h3>
            <p className="text-xs text-gray-500">{tf('actionEternitySub')}</p>
          </Link>

          <Link
            href="/wall"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">{tf('actionWall')}</h3>
            <p className="text-xs text-gray-500">{tf('actionWallSub')}</p>
          </Link>

          <Link
            href="/connect"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Connect</h3>
            <p className="text-xs text-gray-500">Quiet presence</p>
          </Link>

          <Link
            href="/improvement"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📈</div>
            <h3 className="font-bold text-white text-sm mb-1">Improvement</h3>
            <p className="text-xs text-gray-500">Private log</p>
          </Link>

          <Link
            href="/toolkit"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌿</div>
            <h3 className="font-bold text-white text-sm mb-1">Toolkit</h3>
            <p className="text-xs text-gray-500">Grounding tools</p>
          </Link>

          <Link
            href="/safety-plan"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Safety Plan</h3>
            <p className="text-xs text-gray-500">Private crisis plan</p>
          </Link>

          <Link
            href="/checkin"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚓</div>
            <h3 className="font-bold text-white text-sm mb-1">Check-in</h3>
            <p className="text-xs text-gray-500">Private daily anchor</p>
          </Link>
          <Link
            href="/notes"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📝</div>
            <h3 className="font-bold text-white text-sm mb-1">Notes</h3>
            <p className="text-xs text-gray-500">Private device vault</p>
          </Link>

          <Link
            href="/recovery"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌿</div>
            <h3 className="font-bold text-white text-sm mb-1">Recovery</h3>
            <p className="text-xs text-gray-500">Private vault</p>
          </Link>

          <Link
            href="/gratitude"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌟</div>
            <h3 className="font-bold text-white text-sm mb-1">Gratitude</h3>
            <p className="text-xs text-gray-500">Private wins log</p>
          </Link>

          <Link
            href="/triggers"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="font-bold text-white text-sm mb-1">Triggers</h3>
            <p className="text-xs text-gray-500">Private patterns log</p>
          </Link>

          <Link
            href="/insights"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📊</div>
            <h3 className="font-bold text-white text-sm mb-1">Insights</h3>
            <p className="text-xs text-gray-500">Private mood trends</p>
          </Link>

          <Link
            href="/meditation"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧘</div>
            <h3 className="font-bold text-white text-sm mb-1">Meditation</h3>
            <p className="text-xs text-gray-500">Private timer & log</p>
          </Link>

          <Link
            href="/regulation"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌊</div>
            <h3 className="font-bold text-white text-sm mb-1">Regulation</h3>
            <p className="text-xs text-gray-500">Private DBT skills</p>
          </Link>

          <Link
            href="/values"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧭</div>
            <h3 className="font-bold text-white text-sm mb-1">Values</h3>
            <p className="text-xs text-gray-500">Private purpose vault</p>
          </Link>

          <Link
            href="/boundaries"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Boundaries</h3>
            <p className="text-xs text-gray-500">Private needs vault</p>
          </Link>

          <Link
            href="/compassion"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💜</div>
            <h3 className="font-bold text-white text-sm mb-1">Compassion</h3>
            <p className="text-xs text-gray-500">Private self-kindness vault</p>
          </Link>

          <Link
            href="/sleep"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌙</div>
            <h3 className="font-bold text-white text-sm mb-1">Sleep</h3>
            <p className="text-xs text-gray-500">Private rest vault</p>
          </Link>

          <Link
            href="/network"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Network</h3>
            <p className="text-xs text-gray-500">Private support people</p>
          </Link>

          <Link
            href="/selfcare"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌿</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Care</h3>
            <p className="text-xs text-gray-500">Private practices vault</p>
          </Link>

          <Link
            href="/goals"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎯</div>
            <h3 className="font-bold text-white text-sm mb-1">Goals</h3>
            <p className="text-xs text-gray-500">Private intentions vault</p>
          </Link>

          <Link
            href="/habits"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔁</div>
            <h3 className="font-bold text-white text-sm mb-1">Habits</h3>
            <p className="text-xs text-gray-500">Private routines vault</p>
          </Link>

          <Link
            href="/thoughts"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💭</div>
            <h3 className="font-bold text-white text-sm mb-1">Thoughts</h3>
            <p className="text-xs text-gray-500">Private CBT thought records</p>
          </Link>

          <Link
            href="/strengths"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💪</div>
            <h3 className="font-bold text-white text-sm mb-1">Strengths</h3>
            <p className="text-xs text-gray-500">Private strengths inventory</p>
          </Link>

          <Link
            href="/coping"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛠️</div>
            <h3 className="font-bold text-white text-sm mb-1">Coping Skills</h3>
            <p className="text-xs text-gray-500">Private skills library</p>
          </Link>

          <Link
            href="/sensations"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🫀</div>
            <h3 className="font-bold text-white text-sm mb-1">Sensations</h3>
            <p className="text-xs text-gray-500">Private body awareness</p>
          </Link>

          <Link
            href="/relapse"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Relapse Prevention</h3>
            <p className="text-xs text-gray-500">Private warning signs & plan</p>
          </Link>

          <Link
            href="/forgiveness"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Forgiveness</h3>
            <p className="text-xs text-gray-500">Private release & letting go</p>
          </Link>

          <Link
            href="/activation"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="font-bold text-white text-sm mb-1">Activation</h3>
            <p className="text-xs text-gray-500">Private activity & mood log</p>
          </Link>

          <Link
            href="/exposure"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📈</div>
            <h3 className="font-bold text-white text-sm mb-1">Exposure</h3>
            <p className="text-xs text-gray-500">Private fear ladder & SUDS log</p>
          </Link>

          <Link
            href="/anger"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔥</div>
            <h3 className="font-bold text-white text-sm mb-1">Anger & Impulse</h3>
            <p className="text-xs text-gray-500">Private trigger & cooling log</p>
          </Link>

          <Link
            href="/grief"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕯️</div>
            <h3 className="font-bold text-white text-sm mb-1">Grief & Loss</h3>
            <p className="text-xs text-gray-500">Private space for loss & meaning</p>
          </Link>

          <Link
            href="/identity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🪞</div>
            <h3 className="font-bold text-white text-sm mb-1">Identity & Self</h3>
            <p className="text-xs text-gray-500">Private exploration of who you are</p>
          </Link>

          <Link
            href="/selftalk"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💬</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Talk</h3>
            <p className="text-xs text-gray-500">Private inner dialogue vault</p>
          </Link>

          <Link
            href="/bodyimage"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🪞</div>
            <h3 className="font-bold text-white text-sm mb-1">Body Image</h3>
            <p className="text-xs text-gray-500">Private self-perception vault</p>
          </Link>

          <Link
            href="/relationships"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Relationships</h3>
            <p className="text-xs text-gray-500">Private attachment & connection vault</p>
          </Link>

          <Link
            href="/communication"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💬</div>
            <h3 className="font-bold text-white text-sm mb-1">Communication</h3>
            <p className="text-xs text-gray-500">Private conflict & expression vault</p>
          </Link>

          <Link
            href="/trauma"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Trauma</h3>
            <p className="text-xs text-gray-500">Private processing & healing vault</p>
          </Link>

          <Link
            href="/narrative"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📖</div>
            <h3 className="font-bold text-white text-sm mb-1">Narrative</h3>
            <p className="text-xs text-gray-500">Private story rewriting vault</p>
          </Link>

          <Link
            href="/hope"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌟</div>
            <h3 className="font-bold text-white text-sm mb-1">Hope</h3>
            <p className="text-xs text-gray-500">Private resilience & future vision vault</p>
          </Link>

          <Link
            href="/letters"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✉️</div>
            <h3 className="font-bold text-white text-sm mb-1">Unsent Letters</h3>
            <p className="text-xs text-gray-500">Private never-sent processing vault</p>
          </Link>

          <Link
            href="/problems"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧩</div>
            <h3 className="font-bold text-white text-sm mb-1">Problem-Solving</h3>
            <p className="text-xs text-gray-500">Private decision & values-aligned choice vault</p>
          </Link>

          <Link
            href="/capacity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="font-bold text-white text-sm mb-1">Capacity & Energy</h3>
            <p className="text-xs text-gray-500">Private energy, pacing, and restoration vault</p>
          </Link>

          <Link
            href="/evening"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌙</div>
            <h3 className="font-bold text-white text-sm mb-1">Evening Review</h3>
            <p className="text-xs text-gray-500">Private daily integration & reflection vault</p>
          </Link>

          <Link
            href="/tolerance"

          <Link
            href="/parts"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧩</div>
            <h3 className="font-bold text-white text-sm mb-1">Parts Work</h3>
            <p className="text-xs text-gray-500">Private IFS-inspired inner family vault</p>
          </Link>
          <Link
            href="/act"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎯</div>
            <h3 className="font-bold text-white text-sm mb-1">Acceptance & Commitment</h3>
            <p className="text-xs text-gray-500">Private ACT practices: defusion, acceptance, committed action</p>
          </Link>
          <Link
            href="/experiments"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧪</div>
            <h3 className="font-bold text-white text-sm mb-1">Behavioral Experiments</h3>
            <p className="text-xs text-gray-500">Private CBT experiments: test predictions and update beliefs</p>
          </Link>

          <Link
            href="/beliefs"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💎</div>
            <h3 className="font-bold text-white text-sm mb-1">Core Beliefs</h3>
            <p className="text-xs text-gray-500">Private schemas & alternative beliefs vault</p>
          </Link>

          <Link
            href="/modes"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌀</div>
            <h3 className="font-bold text-white text-sm mb-1">Schema Modes</h3>
            <p className="text-xs text-gray-500">Private mode awareness & healthy adult responses</p>
          </Link>
          <Link
            href="/chain"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔗</div>
            <h3 className="font-bold text-white text-sm mb-1">Chain Analysis</h3>
            <p className="text-xs text-gray-500">Private DBT-style behavioral chain mapping</p>
          </Link>

          <Link
            href="/healthy-adult"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Healthy Adult</h3>
            <p className="text-xs text-gray-500">Private vault to strengthen Healthy Adult mode responses</p>
          </Link>


          <Link
            href="/resourcing"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🏔️</div>
            <h3 className="font-bold text-white text-sm mb-1">Resourcing</h3>
            <p className="text-xs text-gray-500">Private safe places & internal resources</p>
          </Link>
          <Link
            href="/weekly"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📅</div>
            <h3 className="font-bold text-white text-sm mb-1">Weekly Review</h3>
            <p className="text-xs text-gray-500">Private weekly integration & intentions</p>
          </Link>
          <Link
            href="/morning"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌅</div>
            <h3 className="font-bold text-white text-sm mb-1">Morning Intention</h3>
            <p className="text-xs text-gray-500">Private daily anchor & values-aligned start</p>
          </Link>
          <Link
            href="/worry"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📦</div>
            <h3 className="font-bold text-white text-sm mb-1">Worry Containment</h3>
            <p className="text-xs text-gray-500">Private parking lot & scheduled worry time</p>
          </Link>
          <Link
            href="/acceptance"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Radical Acceptance</h3>
            <p className="text-xs text-gray-500">Private practice of accepting reality & building willingness</p>
          </Link>
          <Link
            href="/opposite-action"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔄</div>
            <h3 className="font-bold text-white text-sm mb-1">Opposite Action</h3>
            <p className="text-xs text-gray-500">Private DBT skill: act opposite to emotion urges</p>
          </Link>
          <Link
            href="/interpersonal"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Interpersonal Effectiveness</h3>
            <p className="text-xs text-gray-500">Private DEAR MAN, GIVE & FAST practice</p>
          </Link>
          <Link
            href="/distress"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌊</div>
            <h3 className="font-bold text-white text-sm mb-1">Distress Tolerance</h3>
            <p className="text-xs text-gray-500">Private TIPP, ACCEPTS & crisis survival skills</p>
          </Link>
          <Link
            href="/wisemind"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧠</div>
            <h3 className="font-bold text-white text-sm mb-1">Wise Mind</h3>
            <p className="text-xs text-gray-500">Private practice balancing Emotion & Reasonable Mind</p>
          </Link>
          <Link
            href="/checkfacts"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔍</div>
            <h3 className="font-bold text-white text-sm mb-1">Check the Facts</h3>
            <p className="text-xs text-gray-500">Private DBT skill: facts vs. interpretations</p>
          </Link>
          <Link
            href="/abc"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📊</div>
            <h3 className="font-bold text-white text-sm mb-1">ABC Model</h3>
            <p className="text-xs text-gray-500">Private Antecedent–Behavior–Consequence practice</p>
          </Link>
                    <Link
            href="/validation"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💬</div>
            <h3 className="font-bold text-white text-sm mb-1">Validation Practice</h3>
            <p className="text-xs text-gray-500">Private self- and other-validation skill</p>
          </Link>
          <Link
            href="/soothing"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧘</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Soothing Kit</h3>
            <p className="text-xs text-gray-500">Private five-senses inventory of personal comfort practices</p>
          </Link>
          <Link
            href="/metta"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💖</div>
            <h3 className="font-bold text-white text-sm mb-1">Loving-Kindness (Metta)</h3>
            <p className="text-xs text-gray-500">Private compassion practice log for self and others</p>
          </Link>
          <Link
            href="/bodyscan"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧘‍♂️</div>
            <h3 className="font-bold text-white text-sm mb-1">Body Scan</h3>
            <p className="text-xs text-gray-500">Private mindfulness of body and interoceptive awareness log</p>
          </Link>
          <Link
            href="/rain"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌧️</div>
            <h3 className="font-bold text-white text-sm mb-1">RAIN Practice</h3>
            <p className="text-xs text-gray-500">Private Recognize-Allow-Investigate-Nurture emotion practice</p>
          </Link>
          <Link
            href="/breath"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌬️</div>
            <h3 className="font-bold text-white text-sm mb-1">Mindful Breathing</h3>
            <p className="text-xs text-gray-500">Private log of breathing practice sessions and shifts</p>
          </Link>
          <Link
            href="/pmr"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💪</div>
            <h3 className="font-bold text-white text-sm mb-1">Progressive Muscle Relaxation</h3>
            <p className="text-xs text-gray-500">Private log of PMR sessions, tension, and release</p>
          </Link>
          <Link
            href="/imagery"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌄</div>
            <h3 className="font-bold text-white text-sm mb-1">Visualization & Imagery</h3>
            <p className="text-xs text-gray-500">Private log of guided imagery, safe places, and scenes</p>
          </Link>
          <Link
            href="/aftercare"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Crisis Aftercare</h3>
            <p className="text-xs text-gray-500">Private debrief after difficult moments — what helped and lessons</p>
          </Link>
          <Link
            href="/movement"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🚶</div>
            <h3 className="font-bold text-white text-sm mb-1">Embodied Practices & Movement</h3>
            <p className="text-xs text-gray-500">Private log of gentle movement, somatic work, and body awareness</p>
          </Link>
          <Link
            href="/sessions"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📋</div>
            <h3 className="font-bold text-white text-sm mb-1">Therapy Session Notes</h3>
            <p className="text-xs text-gray-500">Private device-only notes, insights, and homework</p>
          </Link>
          <Link
            href="/anchors"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚓</div>
            <h3 className="font-bold text-white text-sm mb-1">Quick Anchors</h3>
            <p className="text-xs text-gray-500">Private inventory of personal grounding anchors and resources</p>
          </Link>
          <Link
            href="/monitoring"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📊</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Monitoring</h3>
            <p className="text-xs text-gray-500">Private device-only symptom & behavior tracking</p>
          </Link>
          <Link
            href="/emotions"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎭</div>
            <h3 className="font-bold text-white text-sm mb-1">Emotions & Feelings</h3>
            <p className="text-xs text-gray-500">Private device-only log for naming emotions, body signals, needs, and what helps</p>
          </Link>
          <Link
            href="/defusion"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💭</div>
            <h3 className="font-bold text-white text-sm mb-1">Cognitive Defusion</h3>
            <p className="text-xs text-gray-500">Private device-only practice log for unhooking from sticky thoughts</p>
          </Link>
          <Link
            href="/shame"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🫶</div>
            <h3 className="font-bold text-white text-sm mb-1">Shame Resilience</h3>
            <p className="text-xs text-gray-500">Private device-only space to recognize, reframe, and reduce shame with compassion</p>
          </Link>
          <Link
            href="/appreciation"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Appreciation</h3>
            <p className="text-xs text-gray-500">Private device-only vault to notice, evidence, and own positive qualities</p>
          </Link>
          <Link
            href="/bestself"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌟</div>
            <h3 className="font-bold text-white text-sm mb-1">Best Possible Self</h3>
            <p className="text-xs text-gray-500">Private device-only practice for envisioning your best possible future self</p>
          </Link>
          <Link
            href="/savoring"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌸</div>
            <h3 className="font-bold text-white text-sm mb-1">Savoring</h3>
            <p className="text-xs text-gray-500">Private device-only practice to amplify and linger with positive moments</p>
          </Link>
          <Link
            href="/curiosity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔍</div>
            <h3 className="font-bold text-white text-sm mb-1">Curiosity & Learning</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, explore, and nurture curiosity</p>
          </Link>
          <Link
            href="/awe"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌌</div>
            <h3 className="font-bold text-white text-sm mb-1">Awe & Wonder</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of awe and vastness</p>
          </Link>
          <Link
            href="/flow"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌀</div>
            <h3 className="font-bold text-white text-sm mb-1">Flow & Engagement</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and learn from deep absorption moments</p>
          </Link>
          <Link
            href="/nature"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-cyan transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌿</div>
            <h3 className="font-bold text-white text-sm mb-1">Nature Connection</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and learn from connection with the natural world</p>
          </Link>
          <Link
            href="/creativity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎨</div>
            <h3 className="font-bold text-white text-sm mb-1">Creativity & Expression</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, process, and honor creative acts and self-expression</p>
          </Link>
          <Link
            href="/play"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎈</div>
            <h3 className="font-bold text-white text-sm mb-1">Playfulness & Spontaneity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, invite, and reflect on moments of play and lightness</p>
          </Link>
          <Link
            href="/music"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🎵</div>
            <h3 className="font-bold text-white text-sm mb-1">Music & Sound Resonance</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and practice music, sound, or sonic regulation</p>
          </Link>
          <Link
            href="/humor"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">😂</div>
            <h3 className="font-bold text-white text-sm mb-1">Humor & Laughter</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and practice humor, laughter, and lightening perspective</p>
          </Link>
          <Link
            href="/kindness"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Kindness & Generosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and practice acts of kindness and generosity</p>
          </Link>
          <Link
            href="/meaning"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌟</div>
            <h3 className="font-bold text-white text-sm mb-1">Meaning-Making & Purpose</h3>
            <p className="text-xs text-gray-500">Private device-only space to explore meanings, values, and purpose</p>
          </Link>
          <Link
            href="/legacy"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌳</div>
            <h3 className="font-bold text-white text-sm mb-1">Legacy & Contribution</h3>
            <p className="text-xs text-gray-500">Private device-only space to reflect on impact, contributions, and the legacy you wish to cultivate</p>
          </Link>
          <Link
            href="/dreams"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌙</div>
            <h3 className="font-bold text-white text-sm mb-1">Dreams & Symbols</h3>
            <p className="text-xs text-gray-500">Private device-only space to record and reflect on dreams, symbols, and personal meanings</p>
          </Link>
          <Link
            href="/shadow"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌑</div>
            <h3 className="font-bold text-white text-sm mb-1">Shadow Work & Integration</h3>
            <p className="text-xs text-gray-500">Private device-only space to explore disowned aspects and pathways toward integration</p>
          </Link>
          <Link
            href="/innercritic"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🗣️</div>
            <h3 className="font-bold text-white text-sm mb-1">Inner Critic Dialogue</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice the critic, explore its message, and practice a compassionate response</p>
          </Link>
          <Link
            href="/innerchild"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">👶</div>
            <h3 className="font-bold text-white text-sm mb-1">Inner Child Dialogue</h3>
            <p className="text-xs text-gray-500">Private device-only space to hear the younger part, meet its needs, and practice reparenting responses</p>
          </Link>
                    <Link
            href="/futureself"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🔮</div>
            <h3 className="font-bold text-white text-sm mb-1">Future Self Dialogue</h3>
            <p className="text-xs text-gray-500">Private device-only space to consult your wise future self and align present choices</p>
          </Link>
          <Link
            href="/pastself"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕰️</div>
            <h3 className="font-bold text-white text-sm mb-1">Past Self Dialogue</h3>
            <p className="text-xs text-gray-500">Private device-only space to meet a younger self with compassion and integrate what you know now</p>
          </Link>
          <Link
            href="/intuition"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Intuition & Inner Wisdom</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice gut feelings, consult your inner knowing, and learn from the outcomes</p>
          </Link>
          <Link
            href="/selftrust"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🛡️</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Trust & Inner Authority</h3>
            <p className="text-xs text-gray-500">Private device-only space to strengthen trust in your own knowing and practice choosing from inner authority</p>
          </Link>
          <Link
            href="/leadership"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">👑</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Leadership & Agency</h3>
            <p className="text-xs text-gray-500">Private device-only space to claim personal agency, align actions with values, and practice leading yourself</p>
          </Link>
          <Link
            href="/efficacy"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💪</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Efficacy & Mastery Experiences</h3>
            <p className="text-xs text-gray-500">Private device-only space to record mastery experiences, notice evidence of capability, and build confidence through small steps</p>
          </Link>
          <Link
            href="/dialectical"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚖️</div>
            <h3 className="font-bold text-white text-sm mb-1">Dialectical Thinking & Both/And</h3>
            <p className="text-xs text-gray-500">Private device-only space to hold opposing truths together, practice both/and synthesis, and reduce black-and-white rigidity</p>
          </Link>
          <Link
            href="/compassion-break"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💚</div>
            <h3 className="font-bold text-white text-sm mb-1">Compassion Break Practice</h3>
            <p className="text-xs text-gray-500">Private device-only space to practice mindfulness of suffering, common humanity, and self-kindness in moments of pain</p>
          </Link>
          <Link
            href="/self-kindness"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">💚</div>
            <h3 className="font-bold text-white text-sm mb-1">Self-Kindness Practice</h3>
            <p className="text-xs text-gray-500">Private device-only space to practice responding to yourself with kindness instead of criticism</p>
          </Link>
          <Link
            href="/self-letter"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✉️</div>
            <h3 className="font-bold text-white text-sm mb-1">Compassionate Letter to Self</h3>
            <p className="text-xs text-gray-500">Private device-only space to write unsent letters of kindness and understanding to yourself</p>
          </Link>
          <Link
            href="/mantra"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Personal Mantra & Affirmation</h3>
            <p className="text-xs text-gray-500">Private device-only space to create and practice personal mantras and affirmations</p>
          </Link>

          <Link
            href="/joy"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌞</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Joy & Pleasure</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, savor, and record moments of joy and delight</p>
          </Link>

          <Link
            href="/courage"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🦁</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Courage & Bravery</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of courage</p>
          </Link>
          <Link
            href="/vulnerability"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Vulnerability & Authentic Openness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of vulnerability and authentic sharing</p>
          </Link>

          <Link
            href="/connection"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🤝</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Connection & Belonging</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and honor moments of connection and belonging</p>
          </Link>

          <Link
            href="/stillness"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Stillness & Inner Peace</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of stillness and peace</p>
          </Link>

          <Link
            href="/presence"

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
          >

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">👁️</div>

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Presence & Mindful Awareness</h3>

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
            <p className="text-xs text-gray-500">Private device-only space to notice and honor moments of presence and mindful awareness</p>

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>
          </Link>

          <Link
            href="/delight"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Delight & Lightness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and savor moments of delight and lightness</p>
          </Link>

          <Link
            href="/contentment"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">😌</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Contentment & Fulfillment</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and honor moments of quiet contentment and enoughness</p>
          </Link>

          <Link
            href="/agency"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚡</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Agency & Empowerment</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice and honor moments of choice, values-aligned action, and empowerment</p>
          </Link>

          <Link
            href="/growth"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌱</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Growth & Learning</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of learning, personal growth, and evolution</p>
          </Link>

          <Link
            href="/clarity"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Clarity & Discernment</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of clear seeing, wise discernment, and insight</p>
          </Link>

          <Link
            href="/lettinggo"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🕊️</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Letting Go & Release</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of release, surrender, and letting go</p>
          </Link>

          <Link
            href="/integration"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🧩</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Integration & Wholeness</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of integration, assimilation, and felt wholeness</p>
          </Link>

          <Link
            href="/rest"

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
          >

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌙</div>

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Rest & Restoration</h3>

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of rest, restoration, and renewal</p>

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>
          </Link>

          <Link
            href="/wonder"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-bold text-white text-sm mb-1">Moments of Wonder & Curiosity</h3>
            <p className="text-xs text-gray-500">Private device-only space to notice, honor, and record moments of wonder, curiosity, and discovery</p>
          </Link>

          <Link
            href="/urgesurfing"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">🌊</div>
            <h3 className="font-bold text-white text-sm mb-1">Urge Surfing</h3>
            <p className="text-xs text-gray-500">Private device-only practice log for riding the wave of urges</p>
          </Link>
          <Link
            href="/settings"
            className="bg-gray-900/50 border-2 border-gray-800 rounded-xl p-5 hover:border-ryvynn-purple transition-all group text-center"
          >
            <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚙️</div>
            <h3 className="font-bold text-white text-sm mb-1">Settings</h3>
            <p className="text-xs text-gray-500">Privacy & account</p>
          </Link>
        </div>

        {/* Recent Transactions */}
        <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 border-2 border-gray-800 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span>💰</span>
            {tf('recentTokenActivity')}
          </h2>

          {tokenData.transactions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>{tf('noTransactions')}</p>
              <p className="text-sm mt-2">{tf('noTransactionsSub')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tokenData.transactions.slice(0, 10).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-4 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-gray-700 transition-colors"
                >
                  <div>
                    <p className="font-medium text-white">{tx.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(tx.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className={`text-xl font-bold ${
                    tx.amount > 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount} 🔥
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Streak Bonuses */}
        <div className="mt-6 p-4 bg-gray-900/30 border border-gray-800 rounded-xl">
          <h3 className="font-bold text-ryvynn-cyan mb-2">{tf('streakBonusTitle')}</h3>
          <ul className="text-sm text-gray-400 space-y-1">
            <li>• {tf('streakBonus3')}</li>
            <li>• {tf('streakBonus7')}</li>
            <li>• {tf('streakBonus30')}</li>
          </ul>
        </div>

        {/* Sanctuary Exit — Ritual of Letting Go */}
        <div className="mt-10 text-center">
          <button
            onClick={() => setShowExit(true)}
            className="text-zinc-600 hover:text-zinc-400 text-xs tracking-widest uppercase transition-colors"
          >
            ◦ Release & Exit This Space ◦
          </button>
        </div>
      </div>

      {/* Sanctuary Exit Modal */}
      {showExit && user && (
        <SanctuaryExit
          userId={user.id}
          isPlusUser={false}
          onComplete={() => { setShowExit(false); window.location.href = '/'; }}
          onCancel={() => setShowExit(false)}
        />
      )}
    </main>
  );
}
