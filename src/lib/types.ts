export type ClientStatus = 'active' | 'paused' | 'completed'

export type IdeaStatus = 'new' | 'approved' | 'in_progress' | 'done'
export type IdeaSource = 'text' | 'pdf'

export type ScriptStatus = 'draft' | 'review' | 'approved' | 'sent_to_revid'

export type ThumbnailStatus = 'draft' | 'approved'

export type ProgressStage = 'idea' | 'script' | 'thumbnail' | 'sent_to_revid'

export interface Client {
  id: string
  name: string
  niche: string
  status: ClientStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Idea {
  id: string
  client_id: string
  title: string
  body_text: string | null
  pdf_url: string | null
  source: IdeaSource
  status: IdeaStatus
  created_by: string | null
  created_at: string
}

export interface Script {
  id: string
  client_id: string
  idea_id: string | null
  title: string
  content: string | null
  status: ScriptStatus
  word_count: number
  created_by: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
  ideas?: Idea
}

export interface Thumbnail {
  id: string
  client_id: string
  script_id: string | null
  image_url: string
  notes: string | null
  status: ThumbnailStatus
  uploaded_by: string | null
  created_at: string
  scripts?: Script
}

export interface ProgressEntry {
  id: string
  client_id: string
  stage: ProgressStage
  completed_at: string
  notes: string | null
  updated_by: string | null
}

export const STATUS_COLORS: Record<string, string> = {
  // Client
  active: 'text-emerald-400 bg-emerald-400/10',
  paused: 'text-yellow-400 bg-yellow-400/10',
  completed: 'text-sky-400 bg-sky-400/10',
  // Ideas
  new: 'text-purple-400 bg-purple-400/10',
  approved: 'text-emerald-400 bg-emerald-400/10',
  in_progress: 'text-blue-400 bg-blue-400/10',
  done: 'text-gray-400 bg-gray-400/10',
  // Scripts
  draft: 'text-gray-400 bg-gray-400/10',
  review: 'text-yellow-400 bg-yellow-400/10',
  sent_to_revid: 'text-sky-400 bg-sky-400/10',
}

export const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  new: 'New',
  approved: 'Approved',
  in_progress: 'In Progress',
  done: 'Done',
  draft: 'Draft',
  review: 'In Review',
  sent_to_revid: 'Sent to Revid',
}
