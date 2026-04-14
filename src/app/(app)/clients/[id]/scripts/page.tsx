import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ScriptsClient } from './scripts-client'

interface Props {
  params: Promise<{ id: string }>
}

export default async function ScriptsPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: client }, { data: scripts }, { data: ideas }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', id).single(),
    supabase.from('scripts').select('*, ideas(title)').eq('client_id', id).order('updated_at', { ascending: false }),
    supabase.from('ideas').select('id, title').eq('client_id', id).order('created_at', { ascending: false }),
  ])

  if (!client) notFound()

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Link href={`/clients/${id}`} className="inline-flex items-center gap-1.5 text-xs mb-6 hover:opacity-80 transition-opacity" style={{ color: '#737373' }}>
        <ArrowLeft size={13} /> {client.name}
      </Link>

      <div className="mb-6">
        <h1 className="text-xl font-bold" style={{ color: '#e5e5e5' }}>Scripts</h1>
        <p className="text-xs mt-0.5" style={{ color: '#737373' }}>{client.name} · {scripts?.length ?? 0} scripts</p>
      </div>

      <ScriptsClient clientId={id} initialScripts={scripts ?? []} ideas={ideas ?? []} />
    </div>
  )
}
