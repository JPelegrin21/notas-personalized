import { useState, useEffect, useCallback } from 'react'
import type { Note, Tag, NoteColor } from '@shared/types'
import { getAdapter } from '../adapters'

const storage = getAdapter()

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const [allNotes, allTags] = await Promise.all([
      storage.notes.getAll(),
      storage.tags.getAll()
    ])
    setNotes(allNotes)
    setTags(allTags)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createNote = async (data: {
    title: string
    content: string
    color: NoteColor
    tags: string[]
    pinned: boolean
  }) => {
    const note = await storage.notes.create({ ...data, archived: false })
    setNotes((prev) => [...prev, note])
    return note
  }

  const updateNote = async (id: string, data: Partial<Note>) => {
    const updated = await storage.notes.update(id, data)
    if (updated) setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)))
    return updated
  }

  const deleteNote = async (id: string) => {
    await storage.notes.delete(id)
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }

  const createTag = async (name: string) => {
    const tag = await storage.tags.create(name)
    setTags((prev) => [...prev, tag])
    return tag
  }

  const deleteTag = async (id: string) => {
    await storage.tags.delete(id)
    setTags((prev) => prev.filter((t) => t.id !== id))
    setNotes((prev) => prev.map((n) => ({ ...n, tags: n.tags.filter((t) => t !== id) })))
  }

  const reorderNote = async (
    draggedId: string,
    targetId: string,
    position: 'before' | 'after'
  ) => {
    const sorted = [...notes].sort((a, b) => a.order - b.order)
    const globalWithoutDragged = sorted.filter((n) => n.id !== draggedId)
    const targetIdx = globalWithoutDragged.findIndex((n) => n.id === targetId)
    if (targetIdx === -1) return

    let newOrder: number
    if (position === 'before') {
      const prev = targetIdx > 0 ? globalWithoutDragged[targetIdx - 1] : null
      const target = globalWithoutDragged[targetIdx]
      newOrder = prev ? (prev.order + target.order) / 2 : target.order - 10000
    } else {
      const target = globalWithoutDragged[targetIdx]
      const next =
        targetIdx < globalWithoutDragged.length - 1
          ? globalWithoutDragged[targetIdx + 1]
          : null
      newOrder = next ? (target.order + next.order) / 2 : target.order + 10000
    }

    await updateNote(draggedId, { order: newOrder })
    // Re-ordenar el array en memoria para que el cambio sea inmediato en la UI
    setNotes((prev) => [...prev].sort((a, b) => a.order - b.order))
  }

  return { notes, tags, loading, createNote, updateNote, deleteNote, createTag, deleteTag, reorderNote }
}
