import type { Note, Tag } from '@shared/types'

const COLOR_BG: Record<string, string> = {
  default: 'bg-white',
  red: 'bg-red-100',
  yellow: 'bg-yellow-100',
  green: 'bg-green-100',
  blue: 'bg-blue-100',
  purple: 'bg-purple-100'
}

interface Props {
  note: Note
  tags: Tag[]
  onClick: () => void
  onPin: () => void
  onArchive: () => void
  onDelete: () => void
}

export default function NoteCard({ note, tags, onClick, onPin, onArchive, onDelete }: Props) {
  const bg = COLOR_BG[note.color] ?? 'bg-white'
  const noteTags = tags.filter((t) => note.tags.includes(t.id))

  return (
    <div
      className={`group relative ${bg} rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all cursor-pointer p-4 flex flex-col gap-2`}
      onClick={onClick}
    >
      {note.pinned && (
        <span className="absolute top-2 right-2 text-amber-500 text-sm">📌</span>
      )}

      {note.title && (
        <h3 className="font-semibold text-gray-800 text-sm leading-snug pr-5 line-clamp-2">
          {note.title}
        </h3>
      )}

      {note.content && (
        <p className="text-gray-600 text-xs leading-relaxed line-clamp-6 whitespace-pre-wrap">
          {note.content}
        </p>
      )}

      {noteTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1">
          {noteTags.map((tag) => (
            <span
              key={tag.id}
              className="text-xs bg-black/10 rounded-full px-2 py-0.5 text-gray-600"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Hover actions */}
      <div
        className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onPin}
          className="p-1 rounded-full hover:bg-black/10 text-gray-500 hover:text-amber-600 text-xs transition-colors"
          title={note.pinned ? 'Desfijar' : 'Fijar'}
        >
          {note.pinned ? '📌' : '📍'}
        </button>
        <button
          onClick={onArchive}
          className="p-1 rounded-full hover:bg-black/10 text-gray-500 hover:text-blue-600 text-xs transition-colors"
          title={note.archived ? 'Desarchivar' : 'Archivar'}
        >
          📦
        </button>
        <button
          onClick={onDelete}
          className="p-1 rounded-full hover:bg-black/10 text-gray-500 hover:text-red-600 text-xs transition-colors"
          title="Eliminar"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}
