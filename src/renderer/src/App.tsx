import { useState, useMemo } from 'react'
import { useNotes } from './hooks/useNotes'
import Sidebar from './components/Sidebar'
import NoteGrid from './components/NoteGrid'
import NoteEditor, { type EditorData } from './components/NoteEditor'
import type { Note } from '@shared/types'

type View = 'all' | 'pinned' | 'archived'

export default function App() {
  const { notes, tags, loading, createNote, updateNote, deleteNote, createTag, deleteTag, reorderNote } =
    useNotes()

  const [view, setView] = useState<View>('all')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)

  const filtered = useMemo(() => {
    let list = notes

    if (view === 'pinned') {
      list = list.filter((n) => n.pinned && !n.archived)
    } else if (view === 'archived') {
      list = list.filter((n) => n.archived)
    } else {
      list = list.filter((n) => !n.archived)
    }

    if (selectedTag) list = list.filter((n) => n.tags.includes(selectedTag))

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
      )
    }

    return [...list.filter((n) => n.pinned), ...list.filter((n) => !n.pinned)]
  }, [notes, view, selectedTag, search])

  const openNewNote = () => {
    setEditingNote(null)
    setEditorOpen(true)
  }

  const openNote = (note: Note) => {
    setEditingNote(note)
    setEditorOpen(true)
  }

  const handleEditorClose = async (data: EditorData | null) => {
    if (data) {
      if (editingNote) {
        await updateNote(editingNote.id, data)
      } else if (data.title || data.content) {
        await createNote(data)
      }
    }
    setEditorOpen(false)
    setEditingNote(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <span className="text-gray-400 text-sm">Cargando…</span>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        view={view}
        onViewChange={(v) => { setView(v); setSelectedTag(null) }}
        tags={tags}
        selectedTag={selectedTag}
        onTagSelect={setSelectedTag}
        onTagDelete={deleteTag}
        onTagCreate={createTag}
        onNewNote={openNewNote}
      />

      <main className="flex-1 min-w-0">
        <NoteGrid
          notes={filtered}
          tags={tags}
          search={search}
          onSearchChange={setSearch}
          onNoteClick={openNote}
          onNoteUpdate={updateNote}
          onNoteDelete={deleteNote}
          onNoteReorder={reorderNote}
          view={view}
        />
      </main>

      {editorOpen && (
        <NoteEditor
          note={editingNote}
          tags={tags}
          defaultTags={!editingNote && selectedTag ? [selectedTag] : undefined}
          onClose={handleEditorClose}
          onTagCreate={createTag}
        />
      )}
    </div>
  )
}
