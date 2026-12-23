import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-6">
      <div className="max-w-md text-center">
        <h2 className="text-2xl font-light mb-4">Page not found</h2>
        <p className="text-gray-400 mb-6">
          The path you requested does not exist in this sanctuary.
        </p>
        <Link
          href="/"
          className="px-6 py-2 border border-white/20 rounded hover:bg-white/10 transition inline-block"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
