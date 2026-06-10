import { useState, useRef } from 'react'
import type { Note, Tag, NoteColor } from '@shared/types'

const COLORS: { value: NoteColor; bg: string; label: string }[] = [
  { value: 'default', bg: 'bg-white', label: 'Blanco' },
  { value: 'red', bg: 'bg-red-100', label: 'Rojo' },
  { value: 'yellow', bg: 'bg-yellow-100', label: 'Amarillo' },
  { value: 'green', bg: 'bg-green-100', label: 'Verde' },
  { value: 'blue', bg: 'bg-blue-100', label: 'Azul' },
  { value: 'purple', bg: 'bg-purple-100', label: 'Morado' }
]

export interface EditorData {
  title: string
  content: string
  color: NoteColor
  tags: string[]
  pinned: boolean
}

interface Props {
  note: Note | null
  tags: Tag[]
  defaultTags?: string[]
  onClose: (data: EditorData | null) => void
  onTagCreate: (name: string) => Promise<Tag>
}

export default function NoteEditor({ note, tags, defaultTags, onClose, onTagCreate }: Props) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [color, setColor] = useState<NoteColor>(note?.color ?? 'default')
  const [selectedTags, setSelectedTags] = useState<string[]>(note?.tags ?? defaultTags ?? [])
  const [pinned, setPinned] = useState(note?.pinned ?? false)
  const [showColors, setShowColors] = useState(false)
  const [showTags, setShowTags] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const overlayRef = useRef<HTMLDivElement>(null)

  const currentBg = COLORS.find((c) => c.value === color)?.bg ?? 'bg-white'

  const handleClose = () => {
    const hasContent = title.trim() || content.trim()
    onClose(hasContent ? { title, content, color, tags: selectedTags, pinned } : null)
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) handleClose()
  }

  const handleAddTag = async () => {
    const name = newTagName.trim()
    if (!name) return
    const tag = await onTagCreate(name)
    setSelectedTags((prev) => [...prev, tag.id])
    setNewTagName('')
  }

  const toggleTag = (id: string) =>
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-6"
      onClick={handleOverlayClick}
    >
      <div
        className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col ${currentBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Título */}
        <div className="flex items-center gap-2 px-4 pt-4">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título"
            className="flex-1 bg-transparent text-gray-800 text-base font-semibold outline-none placeholder-gray-400"
          />
          <button
            onClick={() => setPinned(!pinned)}
            className={`text-sm transition-transform hover:scale-110 ${pinned ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`}
            title={pinned ? 'Desfijar' : 'Fijar'}
          >
            📌
          </button>
        </div>

        {/* Contenido */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Toma una nota..."
          rows={7}
          className="w-full px-4 py-3 bg-transparent text-gray-700 text-sm outline-none resize-none placeholder-gray-400 leading-relaxed"
        />

        {/* Tags aplicadas */}
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1 px-4 pb-2">
            {selectedTags.map((id) => {
              const tag = tags.find((t) => t.id === id)
              return tag ? (
                <span
                  key={id}
                  className="text-xs bg-black/10 rounded-full px-2 py-0.5 text-gray-700"
                >
                  {tag.name}
                </span>
              ) : null
            })}
          </div>
        )}

        {/* Barra de herramientas */}
        <div className="flex items-center justify-between px-3 py-2 border-t border-black/10">
          <div className="flex items-center gap-1">
            {/* Color */}
            <div className="relative">
              <button
                onClick={() => { setShowColors(!showColors); setShowTags(false) }}
                className="p-1.5 rounded-full hover:bg-black/10 transition-colors text-base"
                title="Color"
              >
                🎨
              </button>
              {showColors && (
                <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-xl border border-gray-200 p-2 flex gap-1.5">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => { setColor(c.value); setShowColors(false) }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${c.bg}
                        ${color === c.value ? 'border-gray-700 scale-110' : 'border-gray-300'}`}
                      title={c.label}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Etiquetas */}
            <div className="relative">
              <button
                onClick={() => { setShowTags(!showTags); setShowColors(false) }}
                className="p-1.5 rounded-full hover:bg-black/10 transition-colors text-base"
                title="Etiquetas"
              >
                🏷️
              </button>
              {showTags && (
                <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-xl border border-gray-200 p-2 min-w-44">
                  <div className="max-h-48 overflow-y-auto">
                  {tags.map((tag) => (
                    <label
                      key={tag.id}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag.id)}
                        onChange={() => toggleTag(tag.id)}
                        className="accent-amber-500"
                      />
                      <span className="text-sm text-gray-700">{tag.name}</span>
                    </label>
                  ))}
                  </div>
                  <div className="flex gap-1 mt-1.5 pt-1.5 border-t border-gray-100">
                    <input
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                      placeholder="Nueva etiqueta…"
                      className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-amber-400"
                    />
                    <button
                      onClick={handleAddTag}
                      className="text-xs bg-amber-400 hover:bg-amber-500 text-white rounded-lg px-2 py-1 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-sm text-gray-600 hover:text-gray-800 px-3 py-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
