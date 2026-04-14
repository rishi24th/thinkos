'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { ClientForm } from '@/components/clients/client-form'
import { Plus } from 'lucide-react'

export function AddClientButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">
        <Plus size={14} /> New Client
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add New Client" description="Enter the details for your new YouTube automation client">
        <ClientForm onSuccess={() => setOpen(false)} />
      </Dialog>
    </>
  )
}
