'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient as createSupabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { ClientForm } from '@/components/clients/client-form'
import type { Client } from '@/lib/types'
import { Pencil, Trash2 } from 'lucide-react'

export function ClientActions({ client }: { client: Client }) {
  const router = useRouter()
  const supabase = createSupabase()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    await supabase.from('clients').delete().eq('id', client.id)
    router.push('/clients')
    router.refresh()
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
          <Pencil size={13} /> Edit
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setDeleteOpen(true)} className="hover:text-red-400 hover:bg-red-400/10">
          <Trash2 size={14} />
        </Button>
      </div>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} title="Edit Client">
        <ClientForm client={client} onSuccess={() => setEditOpen(false)} />
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Client" description="This will permanently delete the client and all associated data.">
        <p className="text-sm mb-5" style={{ color: '#a3a3a3' }}>
          Are you sure you want to delete <strong style={{ color: '#e5e5e5' }}>{client.name}</strong>?
          All ideas, scripts, and thumbnails for this client will be lost.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={handleDelete} loading={deleting}>Delete</Button>
        </div>
      </Dialog>
    </>
  )
}
