'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Dialog } from '@/components/ui/dialog'
import { RichEditor } from '@/components/scripts/rich-editor'
import { formatRelative } from '@/lib/utils'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/types'
import type { Script, ScriptStatus } from '@/lib/types'
import { Plus, FileText, Pencil, Trash2, ArrowRight, CheckCircle2 } from 'lucide-react'

interface Idea { id: string; title: string }

interface Props {
  clientId: string
  initialScripts: Script[]
  ideas: Idea[]
}

export function ScriptsClient({ clientId, initialScripts, ideas }: Props) {
  const supabase = createClient()
  const [scripts, setScripts] = useState<Script[]>(initialScripts)
  const [addOpen, setAddOpen] = useState(false)
  const [editScript, setEditScript] = useState<Script | null>(null)
  const [viewScript, setViewScript] = useState<Script | null>(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const channel = supabase
      .channel(`scripts:${clientId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'scripts',
        filter: `client_id=eq.${clientId}`,
      }, () => {
        supabase.from('scripts').select('*, ideas(title)').eq('client_id', clientId)
          .order('updated_at', { ascending: false })
          .then(({ data }) => { if (data) setScripts(data as Script[]) })
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [clientId, supabase])

  const filtered = filter === 'all' ? scripts : scripts.filter(s => s.status === filter)

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
          {['all', 'draft', 'review', 'approved', 'sent_to_revid'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filter === s ? 'bg-[#6366f1] text-white' : 'text-[#737373] hover:text-[#e5e5e5]'}`}
            >
              {s === 'all' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <Button size="sm" className="ml-auto" onClick={() => { setEditScript(null); setAddOpen(true) }}>
          <Plus size={13} /> New Script
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-xl" style={{ border: '1px dashed #2a2a2a' }}>
          <FileText size={30} className="mb-3 opacity-30" style={{ color: '#34d399' }} />
          <p className="text-sm" style={{ color: '#555' }}>No scripts yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((script) => (
            <ScriptRow
              key={script.id}
              script={script}
              onView={() => setViewScript(script)}
              onEdit={() => { setEditScript(script); setAddOpen(true) }}
              onDeleted={(id) => setScripts((p) => p.filter((s) => s.id !== id))}
              onStatusChange={(id, status) =>
                setScripts((p) => p.map((s) => s.id === id ? { ...s, status } : s))
              }
            />
          ))}
        </div>
      )}

      {/* Add/Edit dialog */}
      <ScriptDialog
        open={addOpen}
        onClose={() => { setAddOpen(false); setEditScript(null) }}
        clientId={clientId}
        script={editScript ?? undefined}
        ideas={ideas}
        onSaved={(s) => {
          setScripts((p) => {
            const exists = p.find((x) => x.id === s.id)
            return exists ? p.map((x) => x.id === s.id ? s : x) : [s, ...p]
          })
          setAddOpen(false)
          setEditScript(null)
        }}
      />

      {/* View/full editor dialog */}
      {viewScript && (
        <ScriptViewDialog
          script={viewScript}
          onClose={() => setViewScript(null)}
          onSaved={(s) => {
            setScripts((p) => p.map((x) => x.id === s.id ? s : x))
            setViewScript(s)
          }}
        />
      )}
    </div>
  )
}

function ScriptRow({ script, onView, onEdit, onDeleted, onStatusChange }: {
  script: Script
  onView: () => void
  onEdit: () => void
  onDeleted: (id: string) => void
  onStatusChange: (id: string, status: ScriptStatus) => void
}) {
  const supabase = createClient()

  async function handleDelete() {
    await supabase.from('scripts').delete().eq('id', script.id)
    onDeleted(script.id)
  }

  async function handleStatus(status: ScriptStatus) {
    await supabase.from('scripts').update({ status }).eq('id', script.id)
    onStatusChange(script.id, status)
  }

  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5 rounded-xl hover:bg-[#1c1c1c] transition-colors group cursor-pointer"
      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
      onClick={onView}
    >
      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#34d39920' }}>
        <FileText size={13} style={{ color: '#34d399' }} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: '#e5e5e5' }}>{script.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {(script as Script & { ideas?: { title: string } }).ideas?.title && (
            <span className="text-xs" style={{ color: '#555' }}>
              {(script as Script & { ideas?: { title: string } }).ideas?.title}
            </span>
          )}
          {script.word_count > 0 && (
            <span className="text-[11px]" style={{ color: '#444' }}>{script.word_count} words</span>
          )}
          <span className="text-[11px]" style={{ color: '#444' }}>Updated {formatRelative(script.updated_at)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <select
          value={script.status}
          onChange={(e) => handleStatus(e.target.value as ScriptStatus)}
          className="text-xs rounded-md px-2 py-1 border-0 cursor-pointer focus:outline-none"
          style={{ background: '#222', color: '#a3a3a3' }}
        >
          <option value="draft">Draft</option>
          <option value="review">In Review</option>
          <option value="approved">Approved</option>
          <option value="sent_to_revid">Sent to Revid</option>
        </select>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors" style={{ color: '#737373' }}>
            <Pencil size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete() }} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/10 hover:text-red-400 transition-colors" style={{ color: '#737373' }}>
            <Trash2 size={12} />
          </button>
        </div>

        <ArrowRight size={13} className="opacity-0 group-hover:opacity-40 transition-opacity" style={{ color: '#a3a3a3' }} />
      </div>
    </div>
  )
}

function ScriptDialog({ open, onClose, clientId, script, ideas, onSaved }: {
  open: boolean
  onClose: () => void
  clientId: string
  script?: Script
  ideas: Idea[]
  onSaved: (s: Script) => void
}) {
  const supabase = createClient()
  const [title, setTitle] = useState(script?.title ?? '')
  const [ideaId, setIdeaId] = useState(script?.idea_id ?? '')
  const [status, setStatus] = useState<ScriptStatus>(script?.status ?? 'draft')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setTitle(script?.title ?? '')
    setIdeaId(script?.idea_id ?? '')
    setStatus(script?.status ?? 'draft')
  }, [script, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

    const payload = {
      client_id: clientId,
      title: title.trim(),
      idea_id: ideaId || null,
      status,
    }

    const { data, error } = script?.id
      ? await supabase.from('scripts').update(payload).eq('id', script.id).select('*, ideas(title)').single()
      : await supabase.from('scripts').insert(payload).select('*, ideas(title)').single()

    setLoading(false)
    if (!error && data) onSaved(data as Script)
  }

  return (
    <Dialog open={open} onClose={onClose} title={script ? 'Edit Script' : 'New Script'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="script-title">Script Title *</Label>
          <Input id="script-title" placeholder="e.g. Why You're Always Tired" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
        </div>

        <div>
          <Label htmlFor="script-idea">Linked Idea (optional)</Label>
          <Select id="script-idea" value={ideaId} onChange={(e) => setIdeaId(e.target.value)}>
            <option value="">— No idea linked —</option>
            {ideas.map((idea) => (
              <option key={idea.id} value={idea.id}>{idea.title}</option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="script-status">Status</Label>
          <Select id="script-status" value={status} onChange={(e) => setStatus(e.target.value as ScriptStatus)}>
            <option value="draft">Draft</option>
            <option value="review">In Review</option>
            <option value="approved">Approved</option>
            <option value="sent_to_revid">Sent to Revid</option>
          </Select>
        </div>

        <p className="text-xs" style={{ color: '#555' }}>
          After creating, click the script to open the full editor.
        </p>

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" loading={loading}>
            {script ? 'Save' : 'Create script'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

function ScriptViewDialog({ script, onClose, onSaved }: {
  script: Script
  onClose: () => void
  onSaved: (s: Script) => void
}) {
  const supabase = createClient()
  const [content, setContent] = useState(script.content ?? '')
  const [wordCount, setWordCount] = useState(script.word_count ?? 0)
  const [status, setStatus] = useState<ScriptStatus>(script.status)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const autosave = useCallback(async (html: string, words: number) => {
    setSaved(false)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      setSaving(true)
      const { data } = await supabase.from('scripts')
        .update({ content: html, word_count: words, status })
        .eq('id', script.id)
        .select('*, ideas(title)')
        .single()
      setSaving(false)
      setSaved(true)
      if (data) onSaved(data as Script)
      setTimeout(() => setSaved(false), 2000)
    }, 1000)
  }, [script.id, status, supabase, onSaved])

  function handleChange(html: string, words: number) {
    setContent(html)
    setWordCount(words)
    autosave(html, words)
  }

  async function handleStatusChange(s: ScriptStatus) {
    setStatus(s)
    const { data } = await supabase.from('scripts')
      .update({ status: s })
      .eq('id', script.id)
      .select('*, ideas(title)')
      .single()
    if (data) onSaved(data as Script)
  }

  return (
    <Dialog
      open={true}
      onClose={onClose}
      title={script.title}
      className="max-w-4xl w-[95vw]"
    >
      {/* Status + save indicator */}
      <div className="flex items-center justify-between mb-4 -mt-1">
        <select
          value={status}
          onChange={(e) => handleStatusChange(e.target.value as ScriptStatus)}
          className="text-xs rounded-md px-2 py-1 border focus:outline-none cursor-pointer"
          style={{ background: '#111', border: '1px solid #2a2a2a', color: '#a3a3a3' }}
        >
          <option value="draft">Draft</option>
          <option value="review">In Review</option>
          <option value="approved">Approved</option>
          <option value="sent_to_revid">Sent to Revid</option>
        </select>

        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: '#444' }}>{wordCount} words</span>
          {saving && <span className="text-xs" style={{ color: '#555' }}>Saving...</span>}
          {saved && (
            <span className="flex items-center gap-1 text-xs" style={{ color: '#22c55e' }}>
              <CheckCircle2 size={11} /> Saved
            </span>
          )}
        </div>
      </div>

      <RichEditor
        content={content}
        onChange={handleChange}
        placeholder="Start writing your script here..."
      />
    </Dialog>
  )
}
