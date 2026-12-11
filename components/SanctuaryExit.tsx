'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

interface SanctuaryExitProps {
  userId: string
  isPlusUser?: boolean
  onComplete: () => void
  onCancel: () => void
}

export default function SanctuaryExit({ userId, isPlusUser = false, onComplete, onCancel }: SanctuaryExitProps) {
  const { session } = useAuth();
  const [reflection, setReflection] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [purging, setPurging] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/sanctuary_exit')
      .then(r => r.json())
      .then(d => { setReflection(d.reflection); setLoading(false); })
      .catch(() => { setReflection('You carried something real here today. The space releases it now — and you — gently.'); setLoading(false); })
  }, [])

  const handleRelease = async () => {
    setError(null)

    // Never tell someone their data is gone unless the server confirmed it.
    if (!session?.access_token) {
      setError('Your sign-in has expired, so nothing was erased. Please sign in again and retry.')
      return
    }

    setPurging(true)
    let ok = false
    try {
      const res = await fetch('/api/sanctuary_exit', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({}), // Server derives user and Plus status from verified session
      })
      const data = await res.json().catch(() => null)
      ok = res.ok && data?.success === true
    } catch {
      ok = false
    }

    if (!ok) {
      setPurging(false)
      setError('Something went wrong and your data was not fully erased. Please try again.')
      return
    }

    setDone(true)
    setTimeout(() => {
      onComplete()
    }, 2500)
  }

  if (done) {
    return (
      <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-6">
        <div className="text-center max-w-lg">
          <div className="text-7xl mb-8 opacity-80">✨</div>
          <p className="text-2xl text-white/90 font-light leading-relaxed tracking-wide">
            {reflection || 'The space has been released.'}
          </p>
          <p className="mt-12 text-sm text-white/40 tracking-widest uppercase">You are free</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="relative bg-zinc-950 border border-zinc-800 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl">🔮</div>
        
        <div className="mt-6 mb-8">
          <h2 className="text-2xl font-light text-white tracking-wide mb-4">Release this space</h2>
          {loading ? (
            <p className="text-zinc-500 text-sm animate-pulse">Preparing the release…</p>
          ) : (
            <p className="text-zinc-400 leading-relaxed text-sm">{reflection}</p>
          )}
        </div>

        <div className="w-px h-8 bg-zinc-800 mx-auto" />

        {/* Actions */}
        <div className="space-y-5">
          <p className="text-zinc-600 text-xs">
            This session and all encrypted traces will be permanently erased.
          </p>

          {error && (
            <p role="alert" className="text-red-400 text-xs">
              {error}
            </p>
          )}

          <button
            onClick={handleRelease}
            disabled={purging || loading}
            className="group relative w-full py-4 bg-transparent border border-zinc-800 hover:border-zinc-500 rounded-full transition-all duration-700 overflow-hidden disabled:opacity-40"
          >
            <span className="relative z-10 text-zinc-400 group-hover:text-white transition-colors duration-500 text-sm tracking-wide">
              {purging ? 'Releasing…' : 'Release & Close Space'}
            </span>
            <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform duration-[1500ms]" />
          </button>

          <button
            onClick={onCancel}
            className="text-zinc-600 text-xs hover:text-zinc-400 transition-colors"
          >
            Wait, keep this session
          </button>
        </div>
      </div>
    </div>
  )
}
