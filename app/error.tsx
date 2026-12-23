'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-6">
      <div className="max-w-md text-center">
        <h2 className="text-2xl font-light mb-4">Something went wrong</h2>
        <p className="text-gray-400 mb-6">
          A temporary issue occurred. Your data remains private and on your device.
        </p>
        <button
          onClick={() => reset()}
          className="px-6 py-2 border border-white/20 rounded hover:bg-white/10 transition"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
