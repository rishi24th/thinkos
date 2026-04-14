import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/types'
import { ClientActions } from './client-actions'
import { Lightbulb, FileText, Image, TrendingUp, ArrowLeft } from 'lucide-react'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ClientPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: client }, { count: ideaCount }, { count: scriptCount }, { count: thumbCount }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', id).single(),
    supabase.from('ideas').select('*', { count: 'exact', head: true }).eq('client_id', id),
    supabase.from('scripts').select('*', { count: 'exact', head: true }).eq('client_id', id),
    supabase.from('thumbnails').select('*', { count: 'exact', head: true }).eq('client_id', id),
  ])

  if (!client) notFound()

  const tabs = [
    { label: 'Ideas', href: `/clients/${id}/ideas`, icon: Lightbulb, count: ideaCount ?? 0, color: '#a78bfa' },
    { label: 'Scripts', href: `/clients/${id}/scripts`, icon: FileText, count: scriptCount ?? 0, color: '#34d399' },
    { label: 'Thumbnails', href: `/clients/${id}/thumbnails`, icon: Image, count: thumbCount ?? 0, color: '#fb923c' },
    { label: 'Progress', href: `/clients/${id}/progress`, icon: TrendingUp, count: null, color: '#60a5fa' },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Back */}
      <Link href="/clients" className="inline-flex items-center gap-1.5 text-xs mb-6 hover:opacity-80 transition-opacity" style={{ color: '#737373' }}>
        <ArrowLeft size={13} /> Back to clients
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold"
            style={{ backgroundColor: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }}
          >
            {client.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#e5e5e5' }}>{client.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              {client.niche && <span className="text-sm" style={{ color: '#737373' }}>{client.niche}</span>}
              <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[client.status]}`}>
                {STATUS_LABELS[client.status]}
              </span>
            </div>
          </div>
        </div>
        <ClientActions client={client} />
      </div>

      {client.notes && (
        <div className="mb-6 px-4 py-3 rounded-xl text-sm" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', color: '#a3a3a3' }}>
          {client.notes}
        </div>
      )}

      {/* Module Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tabs.map(({ label, href, icon: Icon, count, color }) => (
          <Link
            key={label}
            href={href}
            className="rounded-xl p-5 hover:border-[#3a3a3a] hover:bg-[#1e1e1e] transition-all group"
            style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: color + '20' }}>
              <Icon size={17} style={{ color }} />
            </div>
            <p className="text-2xl font-bold mb-0.5 group-hover:text-white transition-colors" style={{ color: '#e5e5e5' }}>
              {count ?? '—'}
            </p>
            <p className="text-sm" style={{ color: '#737373' }}>{label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
