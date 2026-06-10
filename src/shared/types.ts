export type NoteColor = 'default' | 'red' | 'yellow' | 'green' | 'blue' | 'purple'

export interface Note {
  id: string
  title: string
  content: string
  color: NoteColor
  tags: string[]
  pinned: boolean
  createdAt: string
  updatedAt: string
  archived: boolean
  order: number
}

export interface Tag {
  id: string
  name: string
}

export interface NotesStore {
  notes: Note[]
  tags: Tag[]
}
