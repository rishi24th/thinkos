'use client'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Dialog } from '@/components/ui/dialog'
import { formatRelative } from '@/lib/utils'
import type { Thumbnail, ThumbnailStatus } from '@/lib/types'
import { Plus, Upload, X, Trash2, CheckCircle, Image } from 'lucide-react'

interface Script { id: string; title: string }

interface Props {
  clientId: string
  initialThumbnails: Thumbnail[]
  scripts: Script[]
}

export function ThumbnailsClient({ clientId, initialThumbnails, scripts }: Props) {
  const supabase = createClient()
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>(initialThumbnails)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const channel = supabase
      .channel(`thumbnails:${clientId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'thumbnails',
        filter: `client_id=eq.${clientId}`,
      }, () => {
        supabase.from('thumbnails').select('*, scripts(title)').eq('client_id', clientId)
          .order('created_at', { ascending: false })
          .then(({ data }) => { if (data) setThumbnails(data as Thumbnail[]) })
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [clientId, supabase])

  const filtered = filter === 'all' ? thumbnails : thumbnails.filter(t => t.status === filter)

  async function handleDelete(id: string) {
    await supabase.from('thumbnails').delete().eq('id', id)
    setThumbnails((p) => p.filter((t) => t.id !== id))
  }

  async function handleApprove(id: string, current: ThumbnailStatus) {
    const next: ThumbnailStatus = current === 'approved' ? 'draft' : 'approved'
    await supabase.from('thumbnails').update({ status: next }).eq('id', id)
    setThumbnails((p) => p.map((t) => t.id === id ? { ...t, status: next } : t))
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
          {['all', 'draft', 'approved'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filter === s ? 'bg-[#6366f1] text-white' : 'text-[#737373] hover:text-[#e5e5e5]'}`}
            >
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <Button size="sm" className="ml-auto" onClick={() => setUploadOpen(true)}>
          <Plus size={13} /> Upload Thumbnail
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-xl" style={{ border: '1px dashed #2a2a2a' }}>
          <Image size={30} className="mb-3 opacity-30" style={{ color: '#fb923c' }} />
          <p className="text-sm" style={{ color: '#555' }}>No thumbnails yet</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((thumb) => (
            <ThumbnailCard
              key={thumb.id}
              thumb={thumb}
              onDelete={() => handleDelete(thumb.id)}
              onApprove={() => handleApprove(thumb.id, thumb.status)}
            />
          ))}
        </div>
      )}

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        clientId={clientId}
        scripts={scripts}
        onSaved={(t) => {
          setThumbnails((p) => [t, ...p])
          setUploadOpen(false)
        }}
      />
    </div>
  )
}

function ThumbnailCard({ thumb, onDelete, onApprove }: {
  thumb: Thumbnail
  onDelete: () => void
  onApprove: () => void
}) {
  return (
    <div
      className="rounded-xl overflow-hidden group"
      style={{ background: '#1a1a1a', border: `1px solid ${thumb.status === 'approved' ? '#22c55e40' : '#2a2a2a'}` }}
    >
      {/* Image */}
      <div className="relative aspect-video bg-[#111] overflow-hidden">
        <img
          src={thumb.image_url}
          alt="Thumbnail"
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
        {thumb.status === 'approved' && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: '#22c55e' }}>
            <CheckCircle size={13} color="white" />
          </div>
        )}
        {/* Hover actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <button
            onClick={onApprove}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: thumb.status === 'approved' ? '#ef4444' : '#22c55e', color: 'white' }}
          >
            {thumb.status === 'approved' ? 'Unapprove' : 'Approve'}
          </button>
          <button
            onClick={onDelete}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: '#ef444420', color: '#ef4444' }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        {(thumb as Thumbnail & { scripts?: { title: string } }).scripts?.title && (
          <p className="text-xs font-medium truncate mb-0.5" style={{ color: '#e5e5e5' }}>
            {(thumb as Thumbnail & { scripts?: { title: string } }).scripts?.title}
          </p>
        )}
        {thumb.notes && (
          <p className="text-xs line-clamp-2 mb-1" style={{ color: '#737373' }}>{thumb.notes}</p>
        )}
        <div className="flex items-center justify-between">
          <span className={`text-[11px] px-1.5 py-0.5 rounded-md font-medium ${thumb.status === 'approved' ? 'text-emerald-400 bg-emerald-400/10' : 'text-gray-400 bg-gray-400/10'}`}>
            {thumb.status === 'approved' ? 'Approved' : 'Draft'}
          </span>
          <span className="text-[11px]" style={{ color: '#444' }}>{formatRelative(thumb.created_at)}</span>
        </div>
      </div>
    </div>
  )
}

function UploadDialog({ open, onClose, clientId, scripts, onSaved }: {
  open: boolean
  onClose: () => void
  clientId: string
  scripts: Script[]
  onSaved: (t: Thumbnail) => void
}) {
  const supabase = createClient()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [scriptId, setScriptId] = useState('')
  const [notes, setNotes] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f && f.type.startsWith('image/')) handleFile(f)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setUploading(true)

    const ext = file.name.split('.').pop()
    const path = `${clientId}/${Date.now()}.${ext}`
    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from('thumbnails')
      .upload(path, file, { upsert: true })

    if (uploadErr) { setUploading(false); return }

    const { data: urlData } = supabase.storage.from('thumbnails').getPublicUrl(uploadData.path)

    const { data, error } = await supabase.from('thumbnails').insert({
      client_id: clientId,
      script_id: scriptId || null,
      image_url: urlData.publicUrl,
      notes: notes.trim() || null,
      status: 'draft',
    }).select('*, scripts(title)').single()

    setUploading(false)
    if (!error && data) {
      onSaved(data as Thumbnail)
      setFile(null); setPreview(null); setScriptId(''); setNotes('')
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Upload Thumbnail">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label>Image File *</Label>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
          {preview ? (
            <div className="relative rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
              <img src={preview} alt="preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => { setFile(null); setPreview(null) }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(0,0,0,0.7)' }}
              >
                <X size={13} color="white" />
              </button>
            </div>
          ) : (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="w-full py-10 rounded-xl border border-dashed flex flex-col items-center gap-2 cursor-pointer hover:border-[#6366f1]/50 transition-colors"
              style={{ borderColor: '#2a2a2a', color: '#555' }}
            >
              <Upload size={22} />
              <span className="text-xs">Drop image here or click to upload</span>
              <span className="text-[11px]" style={{ color: '#444' }}>PNG, JPG, WEBP supported</span>
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="thumb-script">Linked Script (optional)</Label>
          <Select id="thumb-script" value={scriptId} onChange={(e) => setScriptId(e.target.value)}>
            <option value="">— No script linked —</option>
            {scripts.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </Select>
        </div>

        <div>
          <Label htmlFor="thumb-notes">Notes</Label>
          <Textarea id="thumb-notes" placeholder="Any notes about this thumbnail..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        </div>

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" loading={uploading} disabled={!file}>
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
