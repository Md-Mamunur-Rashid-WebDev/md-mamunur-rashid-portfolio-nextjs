// app/error.js
'use client'
import { useEffect } from 'react'

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-dark grid-bg flex items-center justify-center px-6">
      <div className="text-center max-w-md bg-card border border-border rounded-2xl p-8">
        <p className="font-mono text-red-400 text-xs tracking-widest uppercase mb-2">Unexpected Error</p>
        <h2 className="text-2xl font-bold mb-3">Something went wrong</h2>
        <p className="text-gray-400 text-sm mb-6">
          An unexpected error occurred while loading this page. Please try again.
        </p>
        <button type="button" onClick={() => reset()} className="btn-primary">
          Try Again
        </button>
      </div>
    </div>
  )
}
