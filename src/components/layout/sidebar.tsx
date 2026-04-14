'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Brain,
  LayoutDashboard,
  Users,
  Lightbulb,
  FileText,
  Image,
  TrendingUp,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/clients', label: 'Clients', icon: Users },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside
      className="flex flex-col h-screen w-60 flex-shrink-0"
      style={{ background: '#111111', borderRight: '1px solid #1e1e1e' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-14 border-b" style={{ borderColor: '#1e1e1e' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#6366f1' }}>
          <Brain size={14} color="white" />
        </div>
        <span className="font-semibold text-sm tracking-wide" style={{ color: '#e5e5e5' }}>thinkOS</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: '#444' }}>
          Workspace
        </p>

        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all',
                active
                  ? 'bg-[#6366f1]/15 text-[#a5b4fc]'
                  : 'text-[#737373] hover:text-[#e5e5e5] hover:bg-[#1a1a1a]'
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          )
        })}

        <div className="pt-4">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: '#444' }}>
            Quick Access
          </p>
          {[
            { href: '/clients', label: 'Ideas', icon: Lightbulb, sub: 'ideas' },
            { href: '/clients', label: 'Scripts', icon: FileText, sub: 'scripts' },
            { href: '/clients', label: 'Thumbnails', icon: Image, sub: 'thumbnails' },
            { href: '/clients', label: 'Progress', icon: TrendingUp, sub: 'progress' },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-[#555] hover:text-[#a3a3a3] hover:bg-[#1a1a1a] transition-all"
            >
              <Icon size={14} />
              {label}
              <ChevronRight size={11} className="ml-auto opacity-40" />
            </Link>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 border-t pt-3" style={{ borderColor: '#1e1e1e' }}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm w-full text-[#555] hover:text-[#ef4444] hover:bg-[#ef444410] transition-all"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
