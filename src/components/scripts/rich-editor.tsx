'use client'
import React from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import CharacterCount from '@tiptap/extension-character-count'
import {
  Bold, Italic, UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Code, Minus,
  Undo, Redo
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RichEditorProps {
  content: string
  onChange: (content: string, wordCount: number) => void
  placeholder?: string
}

export function RichEditor({ content, onChange, placeholder = 'Start writing your script...' }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const words = editor.storage.characterCount.words()
      onChange(html, words)
    },
    immediatelyRender: false,
  })

  if (!editor) return null

  const toolbarGroups = [
    [
      { icon: Undo, action: () => editor.chain().focus().undo().run(), title: 'Undo', disabled: !editor.can().undo() },
      { icon: Redo, action: () => editor.chain().focus().redo().run(), title: 'Redo', disabled: !editor.can().redo() },
    ],
    [
      { icon: Heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), title: 'H1', active: editor.isActive('heading', { level: 1 }) },
      { icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), title: 'H2', active: editor.isActive('heading', { level: 2 }) },
      { icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), title: 'H3', active: editor.isActive('heading', { level: 3 }) },
    ],
    [
      { icon: Bold, action: () => editor.chain().focus().toggleBold().run(), title: 'Bold', active: editor.isActive('bold') },
      { icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), title: 'Italic', active: editor.isActive('italic') },
      { icon: UnderlineIcon, action: () => editor.chain().focus().toggleUnderline().run(), title: 'Underline', active: editor.isActive('underline') },
      { icon: Strikethrough, action: () => editor.chain().focus().toggleStrike().run(), title: 'Strike', active: editor.isActive('strike') },
    ],
    [
      { icon: List, action: () => editor.chain().focus().toggleBulletList().run(), title: 'Bullet List', active: editor.isActive('bulletList') },
      { icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), title: 'Numbered List', active: editor.isActive('orderedList') },
    ],
    [
      { icon: Quote, action: () => editor.chain().focus().toggleBlockquote().run(), title: 'Quote', active: editor.isActive('blockquote') },
      { icon: Code, action: () => editor.chain().focus().toggleCodeBlock().run(), title: 'Code Block', active: editor.isActive('codeBlock') },
      { icon: Minus, action: () => editor.chain().focus().setHorizontalRule().run(), title: 'Divider' },
    ],
  ]

  const wordCount = editor.storage.characterCount?.words() ?? 0

  return (
    <div className="tiptap-editor flex flex-col rounded-xl overflow-hidden" style={{ border: '1px solid #2a2a2a', background: '#111' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 flex-wrap" style={{ borderBottom: '1px solid #2a2a2a', background: '#161616' }}>
        {toolbarGroups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-0.5">
            {gi > 0 && <div className="w-px h-4 mx-1" style={{ background: '#2a2a2a' }} />}
            {group.map(({ icon: Icon, action, title, active, disabled }: { icon: React.ComponentType<{ size?: number }>, action: () => void, title: string, active?: boolean, disabled?: boolean }) => (
              <button
                key={title}
                type="button"
                title={title}
                onClick={action}
                disabled={disabled}
                className={cn(
                  'w-7 h-7 rounded-md flex items-center justify-center transition-all',
                  active
                    ? 'bg-[#6366f1] text-white'
                    : 'text-[#737373] hover:text-[#e5e5e5] hover:bg-[#222]',
                  disabled && 'opacity-30 cursor-not-allowed'
                )}
              >
                <Icon size={13} />
              </button>
            ))}
          </div>
        ))}

        <div className="ml-auto text-xs" style={{ color: '#444' }}>
          {wordCount} word{wordCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} className="flex-1" />
    </div>
  )
}
