import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { AddClientButton } from './add-client-button'
import { STATUS_COLORS, STATUS_LABELS, type Client } from '@/lib/types'
import { formatRelative } from '@/lib/utils'
import { ArrowRight, Search } from 'lucide-react'

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: clients } = await supabase
    .from('clients')
    .select('*')
    .order('updated_at', { ascending: false })

  const grouped = {
    active: clients?.filter((c: Client) => c.status === 'active') ?? [],
    paused: clients?.filter((c: Client) => c.status === 'paused') ?? [],
    completed: clients?.filter((c: Client) => c.status === 'completed') ?? [],
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#e5e5e5' }}>Clients</h1>
          <p className="text-sm mt-1" style={{ color: '#737373' }}>
            {clients?.length ?? 0} total clients
          </p>
        </div>
        <AddClientButton />
      </div>

      {(!clients || clients.length === 0) ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-2xl"
          style={{ background: '#1a1a1a', border: '1px dashed #2a2a2a' }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: '#222' }}>
            <Search size={22} style={{ color: '#555' }} />
          </div>
          <p className="text-sm font-medium" style={{ color: '#a3a3a3' }}>No clients yet</p>
          <p className="text-xs mt-1 mb-4" style={{ color: '#555' }}>Add your first YouTube automation client</p>
          <AddClientButton />
        </div>
      ) : (
        <div className="space-y-8">
          {(Object.entries(grouped) as [string, Client[]][]).map(([status, list]) => (
            list.length > 0 && (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#555' }}>
                    {STATUS_LABELS[status]}
                  </h2>
                  <span className="text-xs px-1.5 py-0.5 rounded-md" style={{ background: '#222', color: '#666' }}>
                    {list.length}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((client) => (
                    <Link
                      key={client.id}
                      href={`/clients/${client.id}`}
                      className="block rounded-xl p-4 hover:border-[#3a3a3a] hover:bg-[#1e1e1e] transition-all group"
                      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold"
                          style={{ backgroundColor: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}
                        >
                          {client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[client.status]}`}>
                          {STATUS_LABELS[client.status]}
                        </span>
                      </div>

                      <h3 className="font-semibold text-sm mb-0.5 group-hover:text-[#a5b4fc] transition-colors" style={{ color: '#e5e5e5' }}>
                        {client.name}
                      </h3>
                      <p className="text-xs truncate mb-3" style={{ color: '#555' }}>
                        {client.niche || 'No niche set'}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-[11px]" style={{ color: '#444' }}>
                          Updated {formatRelative(client.updated_at)}
                        </span>
                        <ArrowRight size={12} className="opacity-0 group-hover:opacity-60 transition-opacity" style={{ color: '#a5b4fc' }} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  )
}
