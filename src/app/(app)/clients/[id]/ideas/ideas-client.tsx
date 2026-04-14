'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Dialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { formatRelative } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/types'
import type { Idea, IdeaStatus } from '@/lib/types'
import {
  Plus, Lightbulb, FileUp, Pencil, Trash2, Upload, X
} from 'lucide-react'

interface Props {
  clientId: string
  initialIdeas: Idea[]
}

const STATUS_BADGE: Record<IdeaStatus, 'default' | 'success' | 'warning' | 'info' | 'purple'> = {
  new: 'purple',
  approved: 'success',
  in_progress: 'info',
  done: 'default',
}

export function IdeasClient({ clientId, initialIdeas }: Props) {
  const supabase = createClient()
  const [ideas, setIdeas] = useState<Idea[]>(initialIdeas)
  const [addOpen, setAddOpen] = useState(false)
  const [editIdea, setEditIdea] = useState<Idea | null>(null)
  const [filter, setFilter] = useState<string>('all')

  // Real-time sync
  useEffect(() => {
    const channel = supabase
      .channel(`ideas:${clientId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'ideas',
        filter: `client_id=eq.${clientId}`,
      }, () => {
        supabase.from('ideas').select('*').eq('client_id', clientId)
          .order('created_at', { ascending: false })
          .then(({ data }) => { if (data) setIdeas(data) })
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [clientId, supabase])

  const filtered = filter === 'all' ? ideas : ideas.filter(i => i.status === filter)

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
          {['all', 'new', 'approved', 'in_progress', 'done'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filter === s ? 'bg-[#6366f1] text-white' : 'text-[#737373] hover:text-[#e5e5e5]'}`}
            >
              {s === 'all' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => { setEditIdea(null); setAddOpen(true) }}>
            <FileUp size={13} /> Upload PDF
          </Button>
          <Button size="sm" onClick={() => { setEditIdea(null); setAddOpen(true) }}>
            <Plus size={13} /> Add Idea
          </Button>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-xl" style={{ border: '1px dashed #2a2a2a' }}>
          <Lightbulb size={30} className="mb-3 opacity-30" style={{ color: '#a78bfa' }} />
          <p className="text-sm" style={{ color: '#555' }}>No ideas yet</p>
          <p className="text-xs mt-1" style={{ color: '#444' }}>Add text ideas or upload a PDF with your idea list</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((idea) => (
            <IdeaRow
              key={idea.id}
              idea={idea}
              onEdit={() => setEditIdea(idea)}
              onDeleted={(id) => setIdeas((prev) => prev.filter((i) => i.id !== id))}
              onStatusChange={(id, status) =>
                setIdeas((prev) => prev.map((i) => i.id === id ? { ...i, status } : i))
              }
            />
          ))}
        </div>
      )}

      <IdeaDialog
        open={addOpen || !!editIdea}
        onClose={() => { setAddOpen(false); setEditIdea(null) }}
        clientId={clientId}
        idea={editIdea ?? undefined}
        onSaved={(idea) => {
          setIdeas((prev) => {
            const exists = prev.find((i) => i.id === idea.id)
            return exists ? prev.map((i) => i.id === idea.id ? idea : i) : [idea, ...prev]
          })
          setAddOpen(false)
          setEditIdea(null)
        }}
      />
    </div>
  )
}

function IdeaRow({ idea, onEdit, onDeleted, onStatusChange }: {
  idea: Idea
  onEdit: () => void
  onDeleted: (id: string) => void
  onStatusChange: (id: string, status: IdeaStatus) => void
}) {
  const supabase = createClient()

  async function handleDelete() {
    await supabase.from('ideas').delete().eq('id', idea.id)
    onDeleted(idea.id)
  }

  async function handleStatus(status: IdeaStatus) {
    await supabase.from('ideas').update({ status }).eq('id', idea.id)
    onStatusChange(idea.id, status)
  }

  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 rounded-xl hover:bg-[#1c1c1c] transition-colors group"
      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
    >
      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: '#a78bfa20' }}>
        {idea.source === 'pdf' ? <FileUp size={13} style={{ color: '#a78bfa' }} /> : <Lightbulb size={13} style={{ color: '#a78bfa' }} />}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: '#e5e5e5' }}>{idea.title}</p>
        {idea.body_text && (
          <p className="text-xs mt-0.5 line-clamp-2" style={{ color: '#737373' }}>{idea.body_text}</p>
        )}
        {idea.pdf_url && (
          <a href={idea.pdf_url} target="_blank" rel="noopener noreferrer" className="text-xs mt-0.5 hover:underline" style={{ color: '#6366f1' }}>
            View PDF
          </a>
        )}
        <div className="flex items-center gap-2 mt-2">
          <select
            value={idea.status}
            onChange={(e) => handleStatus(e.target.value as IdeaStatus)}
            className="text-xs rounded-md px-2 py-0.5 border-0 cursor-pointer focus:outline-none"
            style={{ background: '#222', color: '#a3a3a3' }}
          >
            <option value="new">New</option>
            <option value="approved">Approved</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <span className="text-[11px]" style={{ color: '#444' }}>{formatRelative(idea.created_at)}</span>
          {idea.created_by && <span className="text-[11px]" style={{ color: '#444' }}>by {idea.created_by}</span>}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button onClick={onEdit} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors" style={{ color: '#737373' }}>
          <Pencil size={12} />
        </button>
        <button onClick={handleDelete} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/10 hover:text-red-400 transition-colors" style={{ color: '#737373' }}>
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  )
}

function IdeaDialog({ open, onClose, clientId, idea, onSaved }: {
  open: boolean
  onClose: () => void
  clientId: string
  idea?: Idea
  onSaved: (idea: Idea) => void
}) {
  const supabase = createClient()
  const [tab, setTab] = useState<'text' | 'pdf'>(idea?.source ?? 'text')
  const [title, setTitle] = useState(idea?.title ?? '')
  const [body, setBody] = useState(idea?.body_text ?? '')
  const [status, setStatus] = useState<IdeaStatus>(idea?.status ?? 'new')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (idea) {
      setTitle(idea.title); setBody(idea.body_text ?? ''); setStatus(idea.status)
      setTab(idea.source ?? 'text')
    } else {
      setTitle(''); setBody(''); setStatus('new'); setTab('text')
    }
    setFile(null)
  }, [idea, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

    let pdfUrl = idea?.pdf_url ?? null

    if (tab === 'pdf' && file) {
      setUploading(true)
      const ext = file.name.split('.').pop()
      const path = `${clientId}/${Date.now()}.${ext}`
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('pdfs')
        .upload(path, file, { upsert: true })
      setUploading(false)

      if (uploadErr) { setLoading(false); return }

      const { data: urlData } = supabase.storage.from('pdfs').getPublicUrl(uploadData.path)
      pdfUrl = urlData.publicUrl
    }

    const payload = {
      client_id: clientId,
      title: title.trim(),
      body_text: tab === 'text' ? body.trim() || null : null,
      pdf_url: tab === 'pdf' ? pdfUrl : null,
      source: tab,
      status,
    }

    const { data, error } = idea?.id
      ? await supabase.from('ideas').update(payload).eq('id', idea.id).select().single()
      : await supabase.from('ideas').insert(payload).select().single()

    setLoading(false)
    if (!error && data) onSaved(data as Idea)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={idea ? 'Edit Idea' : 'Add Idea'}
      className="max-w-lg"
    >
      {/* Tab switcher */}
      {!idea && (
        <div className="flex gap-1 p-1 rounded-lg mb-4" style={{ background: '#111', border: '1px solid #2a2a2a' }}>
          {(['text', 'pdf'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${tab === t ? 'bg-[#6366f1] text-white' : 'text-[#737373] hover:text-[#e5e5e5]'}`}
            >
              {t === 'text' ? '✏️ Text idea' : '📄 Upload PDF'}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="idea-title">Title *</Label>
          <Input id="idea-title" placeholder="Idea title or topic" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
        </div>

        {tab === 'text' ? (
          <div>
            <Label htmlFor="idea-body">Description / Notes</Label>
            <Textarea id="idea-body" placeholder="Describe the idea, angle, hook..." value={body} onChange={(e) => setBody(e.target.value)} rows={4} />
          </div>
        ) : (
          <div>
            <Label>PDF File</Label>
            <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            {file ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: '#111', border: '1px solid #2a2a2a' }}>
                <FileUp size={14} style={{ color: '#a78bfa' }} />
                <span className="text-xs flex-1 truncate" style={{ color: '#e5e5e5' }}>{file.name}</span>
                <button type="button" onClick={() => setFile(null)} style={{ color: '#555' }}><X size={13} /></button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-8 rounded-lg border border-dashed flex flex-col items-center gap-2 hover:border-[#6366f1]/50 transition-colors"
                style={{ borderColor: '#2a2a2a', color: '#555' }}
              >
                <Upload size={20} />
                <span className="text-xs">Click to select PDF</span>
              </button>
            )}
            {idea?.pdf_url && !file && (
              <p className="text-xs mt-1" style={{ color: '#555' }}>
                Current: <a href={idea.pdf_url} target="_blank" rel="noreferrer" style={{ color: '#6366f1' }}>View PDF</a>
              </p>
            )}
          </div>
        )}

        <div>
          <Label htmlFor="idea-status">Status</Label>
          <Select id="idea-status" value={status} onChange={(e) => setStatus(e.target.value as IdeaStatus)}>
            <option value="new">New</option>
            <option value="approved">Approved</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </Select>
        </div>

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" loading={loading || uploading}>
            {uploading ? 'Uploading...' : idea ? 'Save changes' : 'Add idea'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
