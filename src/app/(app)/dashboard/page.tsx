import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { formatRelative } from '@/lib/utils'
import { STATUS_COLORS, STATUS_LABELS, type Client } from '@/lib/types'
import { Users, Lightbulb, FileText, Image, ArrowRight, Plus } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [{ data: clients }, { count: ideaCount }, { count: scriptCount }, { count: thumbCount }] =
    await Promise.all([
      supabase.from('clients').select('*').order('updated_at', { ascending: false }),
      supabase.from('ideas').select('*', { count: 'exact', head: true }),
      supabase.from('scripts').select('*', { count: 'exact', head: true }),
      supabase.from('thumbnails').select('*', { count: 'exact', head: true }),
    ])

  const stats = [
    { label: 'Total Clients', value: clients?.length ?? 0, icon: Users, color: '#6366f1' },
    { label: 'Ideas', value: ideaCount ?? 0, icon: Lightbulb, color: '#a78bfa' },
    { label: 'Scripts', value: scriptCount ?? 0, icon: FileText, color: '#34d399' },
    { label: 'Thumbnails', value: thumbCount ?? 0, icon: Image, color: '#fb923c' },
  ]

  const activeClients = clients?.filter((c: Client) => c.status === 'active') ?? []
  const recentClients = clients?.slice(0, 8) ?? []

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#e5e5e5' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: '#737373' }}>
          Overview of your YouTube automation workspace
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl p-4"
            style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs" style={{ color: '#737373' }}>{label}</span>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: color + '18' }}>
                <Icon size={14} style={{ color }} />
              </div>
            </div>
            <p className="text-3xl font-bold" style={{ color: '#e5e5e5' }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Clients */}
        <div
          className="lg:col-span-2 rounded-xl"
          style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#2a2a2a' }}>
            <h2 className="text-sm font-semibold" style={{ color: '#e5e5e5' }}>All Clients</h2>
            <Link
              href="/clients"
              className="flex items-center gap-1 text-xs hover:opacity-80 transition-opacity"
              style={{ color: '#6366f1' }}
            >
              View all <ArrowRight size={11} />
            </Link>
          </div>

          {recentClients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16" style={{ color: '#555' }}>
              <Users size={32} className="mb-3 opacity-50" />
              <p className="text-sm">No clients yet</p>
              <Link href="/clients" className="text-xs mt-2" style={{ color: '#6366f1' }}>
                Add your first client
              </Link>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: '#2a2a2a' }}>
              {recentClients.map((client: Client) => (
                <Link
                  key={client.id}
                  href={`/clients/${client.id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-[#1e1e1e] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-semibold"
                      style={{ background: '#6366f1/15', color: '#a5b4fc', backgroundColor: 'rgba(99,102,241,0.15)' }}
                    >
                      {client.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: '#e5e5e5' }}>{client.name}</p>
                      <p className="text-xs truncate" style={{ color: '#555' }}>{client.niche || 'No niche set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[client.status]}`}>
                      {STATUS_LABELS[client.status]}
                    </span>
                    <span className="text-xs" style={{ color: '#555' }}>{formatRelative(client.updated_at)}</span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-40 transition-opacity" style={{ color: '#a3a3a3' }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Active Clients Summary */}
        <div
          className="rounded-xl"
          style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
        >
          <div className="px-5 py-4 border-b" style={{ borderColor: '#2a2a2a' }}>
            <h2 className="text-sm font-semibold" style={{ color: '#e5e5e5' }}>Active Clients</h2>
            <p className="text-xs mt-0.5" style={{ color: '#555' }}>{activeClients.length} currently active</p>
          </div>

          <div className="p-4 space-y-2">
            {activeClients.length === 0 ? (
              <p className="text-xs text-center py-8" style={{ color: '#555' }}>No active clients</p>
            ) : (
              activeClients.slice(0, 6).map((client: Client) => (
                <Link
                  key={client.id}
                  href={`/clients/${client.id}`}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-[#222] transition-colors"
                >
                  <div
                    className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
                    style={{ backgroundColor: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}
                  >
                    {client.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: '#e5e5e5' }}>{client.name}</p>
                    <p className="text-[11px] truncate" style={{ color: '#555' }}>{client.niche || '—'}</p>
                  </div>
                </Link>
              ))
            )}

            <Link
              href="/clients/new"
              className="flex items-center gap-2 mt-2 p-2.5 rounded-lg border border-dashed transition-colors hover:border-[#6366f1]/50"
              style={{ borderColor: '#2a2a2a', color: '#555' }}
            >
              <Plus size={13} />
              <span className="text-xs">Add new client</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
