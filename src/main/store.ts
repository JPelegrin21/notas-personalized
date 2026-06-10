import { app } from 'electron'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { randomUUID } from 'crypto'
import type { Note, NotesStore, Tag } from '@shared/types'

function getStorePath(): string {
  if (app.isPackaged) {
    // Portable exe: PORTABLE_EXECUTABLE_DIR apunta al directorio donde está el .exe suelto.
    // De ese modo el JSON viaja junto al ejecutable y se puede compartir copiando la carpeta.
    const portableDir = process.env['PORTABLE_EXECUTABLE_DIR']
    if (portableDir) {
      return join(portableDir, 'data', 'notes.json')
    }
    // Instalador NSIS: guarda en Documentos/Notas para que el usuario lo encuentre fácilmente.
    return join(app.getPath('documents'), 'Notas', 'notes.json')
  }
  // Desarrollo
  return join(app.getPath('userData'), 'notes.json')
}

function read(): NotesStore {
  const path = getStorePath()
  if (!existsSync(path)) return { notes: [], tags: [] }
  try {
    return JSON.parse(readFileSync(path, 'utf-8')) as NotesStore
  } catch {
    return { notes: [], tags: [] }
  }
}

function write(data: NotesStore): void {
  const path = getStorePath()
  const dir = dirname(path)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf-8')
}

export function getAllNotes(): Note[] {
  const store = read()
  // Migración: asigna order a notas creadas antes de este campo
  const notes = store.notes.map((n, i) => ({
    ...n,
    order: n.order ?? (i + 1) * 10000
  }))
  return notes.sort((a, b) => a.order - b.order)
}

export function createNote(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'order'>): Note {
  const store = read()
  const maxOrder = store.notes.reduce((max, n) => Math.max(max, n.order ?? 0), 0)
  const note: Note = {
    ...data,
    order: maxOrder + 10000,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  store.notes.push(note)
  write(store)
  return note
}

export function updateNote(id: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>): Note | null {
  const store = read()
  const idx = store.notes.findIndex((n) => n.id === id)
  if (idx === -1) return null
  store.notes[idx] = { ...store.notes[idx], ...data, updatedAt: new Date().toISOString() }
  write(store)
  return store.notes[idx]
}

export function deleteNote(id: string): boolean {
  const store = read()
  const idx = store.notes.findIndex((n) => n.id === id)
  if (idx === -1) return false
  store.notes.splice(idx, 1)
  write(store)
  return true
}

export function getAllTags(): Tag[] {
  return read().tags
}

export function createTag(name: string): Tag {
  const store = read()
  const tag: Tag = { id: randomUUID(), name }
  store.tags.push(tag)
  write(store)
  return tag
}

export function deleteTag(id: string): boolean {
  const store = read()
  const idx = store.tags.findIndex((t) => t.id === id)
  if (idx === -1) return false
  store.tags.splice(idx, 1)
  store.notes = store.notes.map((n) => ({ ...n, tags: n.tags.filter((t) => t !== id) }))
  write(store)
  return true
}
