// components/dashboard/Header.js
'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  FiLogOut,
  FiBell,
  FiMenu,
  FiX,
  FiGrid,
  FiFolder,
  FiZap,
  FiList,
  FiMail,
  FiUser,
  FiSettings,
  FiExternalLink,
} from 'react-icons/fi'

const mobileNavItems = [
  { href: '/dashboard',          icon: FiGrid,     label: 'Overview' },
  { href: '/dashboard/projects', icon: FiFolder,   label: 'Projects' },
  { href: '/dashboard/skills',   icon: FiZap,      label: 'Skills' },
  { href: '/dashboard/services', icon: FiList,     label: 'Services' },
  { href: '/dashboard/messages', icon: FiMail,     label: 'Messages' },
  { href: '/dashboard/profile',  icon: FiUser,     label: 'Profile' },
  { href: '/dashboard/settings', icon: FiSettings, label: 'Settings' },
]

export default function DashboardHeader({ session }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <header className="h-16 border-b border-border bg-surface/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden w-9 h-9 rounded-lg bg-card border border-border flex items-center justify-center text-gray-300 hover:text-primary transition-colors"
          >
            <FiMenu size={18} />
          </button>
          <div>
            <h1 className="text-sm font-semibold text-gray-200">Welcome back 👋</h1>
            <p className="text-xs text-gray-500">{session?.user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/messages"
            aria-label="View messages"
            className="w-9 h-9 rounded-lg bg-card border border-border flex items-center justify-center text-gray-400 hover:text-primary transition-colors"
          >
            <FiBell size={16} />
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg bg-card border border-border text-sm text-gray-400 hover:text-red-400 hover:border-red-400/30 transition-all"
          >
            <FiLogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-surface border-r border-border flex flex-col min-h-screen">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="font-mono font-bold text-lg">
                <span className="text-primary">&lt;</span>
                Dashboard
                <span className="text-primary">/&gt;</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="text-gray-400 hover:text-white"
              >
                <FiX size={20} />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {mobileNavItems.map(({ href, icon: Icon, label }) => {
                const isActive = pathname === href
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </Link>
                )
              })}
            </nav>
            <div className="p-4 border-t border-border">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-primary transition-colors"
              >
                <FiExternalLink size={18} />
                View Portfolio
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
