// app/not-found.js
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dark grid-bg flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="font-mono text-primary text-sm tracking-widest uppercase mb-3">404 Error</p>
        <h1 className="text-5xl font-bold mb-4 gradient-text">Page Not Found</h1>
        <p className="text-gray-400 mb-8 text-sm leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link href="/" className="btn-primary">
          ← Back to Portfolio
        </Link>
      </div>
    </div>
  )
}
