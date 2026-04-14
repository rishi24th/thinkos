import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { IdeasClient } from './ideas-client'

interface Props {
  params: Promise<{ id: string }>
}

export default async function IdeasPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: client }, { data: ideas }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', id).single(),
    supabase.from('ideas').select('*').eq('client_id', id).order('created_at', { ascending: false }),
  ])

  if (!client) notFound()

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link href={`/clients/${id}`} className="inline-flex items-center gap-1.5 text-xs mb-6 hover:opacity-80 transition-opacity" style={{ color: '#737373' }}>
        <ArrowLeft size={13} /> {client.name}
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: '#e5e5e5' }}>Ideas</h1>
          <p className="text-xs mt-0.5" style={{ color: '#737373' }}>{client.name} · {ideas?.length ?? 0} ideas</p>
        </div>
      </div>

      <IdeasClient clientId={id} initialIdeas={ideas ?? []} />
    </div>
  )
}
