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

  useEffect(() => {
    fetch('/api/sanctuary_exit')
      .then(r => r.json())
      .then(d => { setReflection(d.reflection); setLoading(false); })
      .catch(() => { setReflection('You carried something real here today. The space releases it now — and you — gently.'); setLoading(false); })
  }, [])

  const handleRelease = async () => {
    setPurging(true)
    try {
      await fetch('/api/sanctuary_exit', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({}), // Server derives user and Plus status from verified session
      })
    } catch (e) { /* silent */ }
    
    setDone(true)
    setTimeout(() => {
      onComplete()
    }, 2500)
  }

  if (done) {
    return (
      <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">✨</div>
          <p className="text-xl text-white/90 leading-relaxed">{reflection || 'The space has been released.'}</p>
          <p className="mt-8 text-sm text-white/50">You are free.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl animate-pulse mb-4">🔮</div>
          <p className="text-white/70">Preparing the release...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-6">
      <div className="bg-zinc-900/90 border border-white/10 rounded-2xl p-8 max-w-md w-full text-center">
        <div className="text-5xl mb-6">🔮</div>
        <h2 className="text-2xl font-light text-white mb-4">Release this space</h2>
        <p className="text-white/70 leading-relaxed mb-6">{reflection}</p>
        <p className="text-sm text-white/50 mb-8">This session and all encrypted traces will be permanently erased.</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={handleRelease}
            disabled={purging}
            className="w-full py-3 rounded-full bg-white text-black font-medium hover:bg-white/90 disabled:opacity-50"
          >
            {purging ? 'Releasing...' : 'Release everything'}
          </button>
          <button
            onClick={onCancel}
            className="w-full py-3 rounded-full border border-white/20 text-white/80 hover:bg-white/5"
          >
            Wait, keep this session
          </button>
        </div>
      </div>
    </div>
  )
}
