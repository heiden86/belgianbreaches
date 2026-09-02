import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="label-xs mb-4">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-mist-100">Record not found</h1>
      <p className="mt-3 text-sm text-mist-400">
        This page does not exist, or the record has been removed following an editorial review.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded bg-accent-500 px-3 py-2 text-sm font-semibold text-ink-950 hover:bg-accent-400"
        >
          Back to the monitor
        </Link>
        <Link
          href="/incidents"
          className="rounded border border-white/12 px-3 py-2 text-sm text-mist-200 hover:border-white/25"
        >
          Browse incidents
        </Link>
      </div>
    </div>
  );
}
