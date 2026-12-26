'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled application error:', error)
  }, [error])

  return (
    <section className="min-h-[60vh] flex items-center justify-center px-4 py-24">
      <div className="bento-card p-8 sm:p-10 max-w-lg w-full text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-violet-400 mb-4">
          Something went wrong
        </p>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold mb-4" style={{ color: 'var(--text-main)' }}>
          This page hit an unexpected error
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
          Try again, or head back to the homepage if the problem persists.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="px-6 py-3 rounded-full bg-violet-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-violet-500 transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full border text-xs font-semibold uppercase tracking-wider transition-colors hover:border-violet-500"
            style={{ borderColor: 'var(--border)', color: 'var(--text-main)' }}
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
