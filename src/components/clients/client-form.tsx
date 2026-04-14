'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient as createSupabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import type { Client } from '@/lib/types'

interface ClientFormProps {
  client?: Client
  onSuccess?: () => void
}

export function ClientForm({ client, onSuccess }: ClientFormProps) {
  const router = useRouter()
  const supabase = createSupabase()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState(client?.name ?? '')
  const [niche, setNiche] = useState(client?.niche ?? '')
  const [status, setStatus] = useState(client?.status ?? 'active')
  const [notes, setNotes] = useState(client?.notes ?? '')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError('')

    const data = { name: name.trim(), niche: niche.trim(), status, notes: notes.trim() || null }

    const { error: err } = client?.id
      ? await supabase.from('clients').update(data).eq('id', client.id)
      : await supabase.from('clients').insert(data)

    if (err) {
      setError(err.message)
      setLoading(false)
      return
    }

    router.refresh()
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Client Name *</Label>
        <Input
          id="name"
          placeholder="e.g. Tech Explained"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div>
        <Label htmlFor="niche">Niche / Category</Label>
        <Input
          id="niche"
          placeholder="e.g. Finance, Tech, Health"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
        />
      </div>

      <div>
        <Label htmlFor="status">Status</Label>
        <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'paused' | 'completed')}>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
        </Select>
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="Any notes about this client..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </div>

      {error && (
        <p className="text-xs px-3 py-2 rounded-lg" style={{ color: '#ef4444', background: '#ef444410' }}>
          {error}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} className="flex-1">
          {client ? 'Save changes' : 'Create client'}
        </Button>
      </div>
    </form>
  )
}
