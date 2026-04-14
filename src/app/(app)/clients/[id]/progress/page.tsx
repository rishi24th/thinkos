import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ProgressClient } from './progress-client'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProgressPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: client }, { data: ideas }, { data: scripts }, { data: thumbnails }, { data: log }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', id).single(),
    supabase.from('ideas').select('id, title, status').eq('client_id', id),
    supabase.from('scripts').select('id, title, status').eq('client_id', id),
    supabase.from('thumbnails').select('id, status').eq('client_id', id),
    supabase.from('progress_log').select('*').eq('client_id', id).order('completed_at', { ascending: false }),
  ])

  if (!client) notFound()

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Link href={`/clients/${id}`} className="inline-flex items-center gap-1.5 text-xs mb-6 hover:opacity-80 transition-opacity" style={{ color: '#737373' }}>
        <ArrowLeft size={13} /> {client.name}
      </Link>

      <div className="mb-6">
        <h1 className="text-xl font-bold" style={{ color: '#e5e5e5' }}>Progress</h1>
        <p className="text-xs mt-0.5" style={{ color: '#737373' }}>{client.name}</p>
      </div>

      <ProgressClient
        clientId={id}
        initialLog={log ?? []}
        stats={{
          totalIdeas: ideas?.length ?? 0,
          approvedIdeas: ideas?.filter(i => i.status === 'approved' || i.status === 'done').length ?? 0,
          totalScripts: scripts?.length ?? 0,
          approvedScripts: scripts?.filter(s => s.status === 'approved' || s.status === 'sent_to_revid').length ?? 0,
          totalThumbnails: thumbnails?.length ?? 0,
          approvedThumbnails: thumbnails?.filter(t => t.status === 'approved').length ?? 0,
          sentToRevid: scripts?.filter(s => s.status === 'sent_to_revid').length ?? 0,
        }}
      />
    </div>
  )
}
