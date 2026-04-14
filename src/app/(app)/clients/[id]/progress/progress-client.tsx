'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { formatRelative, formatDate } from '@/lib/utils'
import type { ProgressEntry, ProgressStage } from '@/lib/types'
import { Lightbulb, FileText, Image, Send, Plus, CheckCircle2, TrendingUp } from 'lucide-react'

interface Stats {
  totalIdeas: number
  approvedIdeas: number
  totalScripts: number
  approvedScripts: number
  totalThumbnails: number
  approvedThumbnails: number
  sentToRevid: number
}

const STAGES: { key: ProgressStage; label: string; icon: typeof Lightbulb; color: string }[] = [
  { key: 'idea', label: 'Idea', icon: Lightbulb, color: '#a78bfa' },
  { key: 'script', label: 'Script', icon: FileText, color: '#34d399' },
  { key: 'thumbnail', label: 'Thumbnail', icon: Image, color: '#fb923c' },
  { key: 'sent_to_revid', label: 'Sent to Revid', icon: Send, color: '#60a5fa' },
]

export function ProgressClient({ clientId, initialLog, stats }: {
  clientId: string
  initialLog: ProgressEntry[]
  stats: Stats
}) {
  const supabase = createClient()
  const [log, setLog] = useState<ProgressEntry[]>(initialLog)
  const [addOpen, setAddOpen] = useState(false)
  const [stage, setStage] = useState<ProgressStage>('idea')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const channel = supabase
      .channel(`progress:${clientId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'progress_log',
        filter: `client_id=eq.${clientId}`,
      }, () => {
        supabase.from('progress_log').select('*').eq('client_id', clientId)
          .order('completed_at', { ascending: false })
          .then(({ data }) => { if (data) setLog(data as ProgressEntry[]) })
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [clientId, supabase])

  async function handleAddEntry() {
    setSaving(true)
    const { data } = await supabase.from('progress_log').insert({
      client_id: clientId,
      stage,
      notes: notes.trim() || null,
    }).select().single()
    setSaving(false)
    if (data) {
      setLog((p) => [data as ProgressEntry, ...p])
      setAddOpen(false)
      setNotes('')
    }
  }

  const pipeline = [
    { label: 'Ideas Ready', value: stats.approvedIdeas, total: stats.totalIdeas, color: '#a78bfa' },
    { label: 'Scripts Done', value: stats.approvedScripts, total: stats.totalScripts, color: '#34d399' },
    { label: 'Thumbnails', value: stats.approvedThumbnails, total: stats.totalThumbnails, color: '#fb923c' },
    { label: 'Sent to Revid', value: stats.sentToRevid, total: stats.totalScripts, color: '#60a5fa' },
  ]

  return (
    <div className="space-y-6">
      {/* Pipeline Overview */}
      <div className="rounded-xl p-5" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
        <h2 className="text-sm font-semibold mb-4" style={{ color: '#e5e5e5' }}>Pipeline Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {pipeline.map(({ label, value, total, color }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold mb-0.5" style={{ color }}>{value}</p>
              <p className="text-xs mb-2" style={{ color: '#737373' }}>{label}</p>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#2a2a2a' }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: total > 0 ? `${(value / total) * 100}%` : '0%', background: color }}
                />
              </div>
              <p className="text-[11px] mt-1" style={{ color: '#444' }}>{total} total</p>
            </div>
          ))}
        </div>
      </div>

      {/* Kanban-style stage tracker */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STAGES.map(({ key, label, icon: Icon, color }) => {
          const stageEntries = log.filter(e => e.stage === key)
          return (
            <div
              key={key}
              className="rounded-xl p-4"
              style={{ background: '#1a1a1a', border: `1px solid ${color}25` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: color + '20' }}>
                  <Icon size={12} style={{ color }} />
                </div>
                <span className="text-xs font-medium" style={{ color: '#e5e5e5' }}>{label}</span>
              </div>
              <p className="text-2xl font-bold mb-1" style={{ color }}>{stageEntries.length}</p>
              <p className="text-[11px]" style={{ color: '#555' }}>updates logged</p>
            </div>
          )
        })}
      </div>

      {/* Activity Log */}
      <div className="rounded-xl" style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#2a2a2a' }}>
          <h2 className="text-sm font-semibold" style={{ color: '#e5e5e5' }}>Activity Log</h2>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus size={13} /> Log Update
          </Button>
        </div>

        {log.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: '#555' }}>
            <TrendingUp size={28} className="mb-3 opacity-30" />
            <p className="text-sm">No activity logged yet</p>
            <p className="text-xs mt-1" style={{ color: '#444' }}>Log milestones and progress updates</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: '#1e1e1e' }}>
            {log.map((entry) => {
              const stage = STAGES.find(s => s.key === entry.stage)
              return (
                <div key={entry.id} className="flex items-start gap-3 px-5 py-3.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: (stage?.color ?? '#6366f1') + '20' }}>
                    {stage && <stage.icon size={13} style={{ color: stage.color }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium" style={{ color: stage?.color ?? '#a3a3a3' }}>
                        {stage?.label}
                      </span>
                      <span className="text-[11px]" style={{ color: '#444' }}>{formatRelative(entry.completed_at)}</span>
                    </div>
                    {entry.notes && <p className="text-xs mt-0.5" style={{ color: '#737373' }}>{entry.notes}</p>}
                  </div>
                  <span className="text-[11px] flex-shrink-0" style={{ color: '#444' }}>
                    {formatDate(entry.completed_at)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title="Log Progress Update">
        <div className="space-y-4">
          <div>
            <Label htmlFor="log-stage">Stage Completed</Label>
            <Select id="log-stage" value={stage} onChange={(e) => setStage(e.target.value as ProgressStage)}>
              <option value="idea">Idea</option>
              <option value="script">Script</option>
              <option value="thumbnail">Thumbnail</option>
              <option value="sent_to_revid">Sent to Revid</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="log-notes">Notes (optional)</Label>
            <Textarea
              id="log-notes"
              placeholder="What was completed? Any context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <Button variant="secondary" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={handleAddEntry}>Log Update</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
