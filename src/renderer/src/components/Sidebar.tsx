import { useState, useRef } from 'react'
import type { Tag } from '@shared/types'

type View = 'all' | 'pinned' | 'archived'

interface Props {
  view: View
  onViewChange: (v: View) => void
  tags: Tag[]
  selectedTag: string | null
  onTagSelect: (id: string | null) => void
  onTagDelete: (id: string) => void
  onTagCreate: (name: string) => void
  onNewNote: () => void
}

export default function Sidebar({
  view,
  onViewChange,
  tags,
  selectedTag,
  onTagSelect,
  onTagDelete,
  onTagCreate,
  onNewNote
}: Props) {
  const [addingTag, setAddingTag] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleOpenInput = () => {
    setAddingTag(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const handleSubmit = () => {
    const name = newTagName.trim()
    if (name) onTagCreate(name)
    setNewTagName('')
    setAddingTag(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
    if (e.key === 'Escape') { setNewTagName(''); setAddingTag(false) }
  }

  const navItem = (label: string, icon: string, value: View) => (
    <button
      onClick={() => { onViewChange(value); onTagSelect(null) }}
      className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors
        ${view === value && !selectedTag
          ? 'bg-amber-100 text-amber-800'
          : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
      <span className="text-base">{icon}</span>
      {label}
    </button>
  )

  return (
    <aside className="w-56 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">📝</span>
          <span className="font-semibold text-gray-800 text-lg">Notas</span>
        </div>
        <button
          onClick={onNewNote}
          className="w-full flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
        >
          <span className="text-base">+</span>
          Nueva nota
        </button>
      </div>

      <nav className="p-2 space-y-0.5">
        {navItem('Todas', '🏠', 'all')}
        {navItem('Fijadas', '📌', 'pinned')}
        {navItem('Archivadas', '📦', 'archived')}
      </nav>

      <div className="px-2 mt-2 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-3 py-1.5">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Etiquetas
          </span>
          <button
            onClick={handleOpenInput}
            className="text-gray-400 hover:text-gray-600 text-lg leading-none"
            title="Nueva etiqueta"
          >
            +
          </button>
        </div>

        {addingTag && (
          <div className="flex gap-1 px-1 mb-1">
            <input
              ref={inputRef}
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleSubmit}
              placeholder="Nombre…"
              className="flex-1 text-xs border border-amber-300 rounded-lg px-2 py-1 outline-none focus:border-amber-400"
            />
          </div>
        )}

        <div className="space-y-0.5">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className={`group flex items-center justify-between px-3 py-1.5 rounded-lg cursor-pointer transition-colors
                ${selectedTag === tag.id
                  ? 'bg-amber-100 text-amber-800'
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
              onClick={() => onTagSelect(selectedTag === tag.id ? null : tag.id)}
            >
              <span className="flex items-center gap-2 text-sm">
                <span>🏷️</span>
                {tag.name}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); onTagDelete(tag.id) }}
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity text-xs"
                title="Eliminar etiqueta"
              >
                ✕
              </button>
            </div>
          ))}
          {tags.length === 0 && !addingTag && (
            <p className="text-xs text-gray-400 px-3 py-2">Sin etiquetas aún</p>
          )}
        </div>
      </div>
    </aside>
  )
}
