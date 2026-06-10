import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Note, Tag } from '@shared/types'
import NoteCard from './NoteCard'

type View = 'all' | 'pinned' | 'archived'

interface Props {
  notes: Note[]
  tags: Tag[]
  search: string
  onSearchChange: (q: string) => void
  onNoteClick: (note: Note) => void
  onNoteUpdate: (id: string, data: Partial<Note>) => void
  onNoteDelete: (id: string) => void
  onNoteReorder: (draggedId: string, targetId: string, position: 'before' | 'after') => void
  view: View
}

const VIEW_LABELS: Record<View, string> = {
  all: 'Todas las notas',
  pinned: 'Fijadas',
  archived: 'Archivadas'
}

interface GhostInfo { noteId: string; offsetX: number; offsetY: number; w: number; initX: number; initY: number }

const DRAG_THRESHOLD_SQ = 64 // 8px²
const SNAP_RANGE = 64

export default function NoteGrid({
  notes, tags, search, onSearchChange, onNoteClick,
  onNoteUpdate, onNoteDelete, onNoteReorder, view
}: Props) {
  // Estado React — solo para renderizar
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<{ id: string; position: 'before' | 'after' } | null>(null)
  const [ghostInfo, setGhostInfo] = useState<GhostInfo | null>(null)

  // Refs mutables — siempre sincronos, sin batching de React
  // Usados en los window handlers para leer/escribir valores actuales
  const _draggedId = useRef<string | null>(null)
  const _dropTarget = useRef<{ id: string; position: 'before' | 'after' } | null>(null)
  const _ghostOffset = useRef({ x: 0, y: 0 })
  const ghostElRef = useRef<HTMLDivElement | null>(null)
  const pendingRef = useRef<{
    noteId: string; startX: number; startY: number; offsetX: number; offsetY: number; ghostW: number
  } | null>(null)

  // Refs estables para callbacks y datos (sin stale closures en useEffect vacío)
  const notesRef = useRef(notes); notesRef.current = notes
  const onReorderRef = useRef(onNoteReorder); onReorderRef.current = onNoteReorder
  const onClickRef = useRef(onNoteClick); onClickRef.current = onNoteClick

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pending = pendingRef.current

      // — Fase 1: detectar si el movimiento supera el umbral de drag —
      if (!_draggedId.current && pending) {
        const dx = e.clientX - pending.startX
        const dy = e.clientY - pending.startY
        if (dx * dx + dy * dy < DRAG_THRESHOLD_SQ) return

        _draggedId.current = pending.noteId
        _ghostOffset.current = { x: pending.offsetX, y: pending.offsetY }
        setDraggedId(pending.noteId)
        setGhostInfo({
          noteId: pending.noteId,
          offsetX: pending.offsetX,
          offsetY: pending.offsetY,
          w: pending.ghostW,
          initX: e.clientX,
          initY: e.clientY
        })
        return
      }

      if (!_draggedId.current) return

      // — Fase 2: drag activo —

      // Ghost: DOM directo, sin re-render de React (fluido a 60fps)
      if (ghostElRef.current) {
        ghostElRef.current.style.left = `${e.clientX - _ghostOffset.current.x}px`
        ghostElRef.current.style.top = `${e.clientY - _ghostOffset.current.y}px`
      }

      // Detectar tarjeta bajo el cursor
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
      let noteEl = el?.closest('[data-note-id]') as HTMLElement | null

      // Snap: tarjeta más cercana si el cursor está en un hueco entre tarjetas
      if (!noteEl) {
        let closest: HTMLElement | null = null
        let closestDist = SNAP_RANGE
        document.querySelectorAll<HTMLElement>('[data-note-id]').forEach((cardEl) => {
          const r = cardEl.getBoundingClientRect()
          const cx = Math.max(r.left, Math.min(e.clientX, r.right))
          const cy = Math.max(r.top, Math.min(e.clientY, r.bottom))
          const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
          if (dist < closestDist) { closestDist = dist; closest = cardEl }
        })
        noteEl = closest
      }

      let newDT: typeof _dropTarget.current = null
      if (noteEl) {
        const targetId = noteEl.dataset.noteId!
        if (targetId !== _draggedId.current) {
          const allNotes = notesRef.current
          const dragged = allNotes.find((n) => n.id === _draggedId.current)
          const target = allNotes.find((n) => n.id === targetId)
          if (dragged && target && dragged.pinned === target.pinned) {
            const rect = noteEl.getBoundingClientRect()
            newDT = {
              id: targetId,
              position: e.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
            }
          }
        }
      }

      // Solo actualizar si cambió (evita re-renders innecesarios)
      if (_dropTarget.current?.id !== newDT?.id || _dropTarget.current?.position !== newDT?.position) {
        _dropTarget.current = newDT    // sincrónico — disponible inmediatamente en onUp
        setDropTarget(newDT)           // asíncrono — solo para el highlight visual
      }
    }

    const onUp = () => {
      const id = _draggedId.current
      const dt = _dropTarget.current  // ref sincrónica — nunca tiene el valor batched de React
      const pending = pendingRef.current

      if (id && dt) {
        onReorderRef.current(id, dt.id, dt.position)
      } else if (!id && pending) {
        // Fue un click, no un drag
        const note = notesRef.current.find((n) => n.id === pending.noteId)
        if (note) onClickRef.current(note)
      }

      // Limpiar todo
      pendingRef.current = null
      _draggedId.current = null
      _dropTarget.current = null
      setDraggedId(null)
      setDropTarget(null)
      setGhostInfo(null)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, []) // sin deps: todo lo mutable va por refs

  const handlePointerDown = (note: Note) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    if ((e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    pendingRef.current = {
      noteId: note.id,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      ghostW: rect.width
    }
  }

  const draggedNote = ghostInfo ? notes.find((n) => n.id === ghostInfo.noteId) : null

  return (
    <div className="flex flex-col h-full">
      {/* Barra superior */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-gray-200 bg-white">
        <h1 className="text-sm font-semibold text-gray-500 w-28 flex-shrink-0">
          {VIEW_LABELS[view]}
        </h1>
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar notas..."
            className="w-full bg-gray-100 rounded-full py-1.5 pl-8 pr-4 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-amber-300 transition-all"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Grid — las tarjetas NO se mueven durante el drag */}
      <div className="flex-1 overflow-y-auto p-6">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
            <span className="text-5xl">📋</span>
            <p className="text-sm">
              {search ? 'Sin resultados para esa búsqueda' : 'No hay notas aquí todavía'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 items-start">
            {notes.map((note) => {
              const isTarget = dropTarget?.id === note.id
              const isDragged = draggedId === note.id
              return (
                <div
                  key={note.id}
                  data-note-id={note.id}
                  className={[
                    'select-none rounded-xl transition-shadow',
                    isDragged ? 'opacity-0' : '',
                    !draggedId ? 'cursor-grab' : !isDragged ? 'cursor-grabbing' : '',
                    isTarget ? 'ring-2 ring-blue-400 ring-offset-1' : ''
                  ].join(' ')}
                  onPointerDown={handlePointerDown(note)}
                >
                  <NoteCard
                    note={note}
                    tags={tags}
                    onClick={() => {}}
                    onPin={() => onNoteUpdate(note.id, { pinned: !note.pinned })}
                    onArchive={() => onNoteUpdate(note.id, { archived: !note.archived })}
                    onDelete={() => {
                      if (confirm('¿Eliminar esta nota?')) onNoteDelete(note.id)
                    }}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Ghost card: copia de la tarjeta siguiendo el cursor (actualizado por DOM directo) */}
      {draggedNote && ghostInfo &&
        createPortal(
          <div
            ref={ghostElRef}
            className="fixed pointer-events-none z-50 rotate-1 opacity-90 shadow-2xl"
            style={{
              left: ghostInfo.initX - ghostInfo.offsetX,
              top: ghostInfo.initY - ghostInfo.offsetY,
              width: ghostInfo.w,
              willChange: 'left, top'
            }}
          >
            <NoteCard
              note={draggedNote}
              tags={tags}
              onClick={() => {}}
              onPin={() => {}}
              onArchive={() => {}}
              onDelete={() => {}}
            />
          </div>,
          document.body
        )}
    </div>
  )
}
