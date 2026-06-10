import { ipcMain } from 'electron'
import type { Note } from '@shared/types'
import * as store from './store'

export function registerIpcHandlers(): void {
  ipcMain.handle('notes:get-all', () => store.getAllNotes())

  ipcMain.handle('notes:create', (_e, data: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'order'>) =>
    store.createNote(data)
  )

  ipcMain.handle('notes:update', (_e, id: string, data: Partial<Note>) =>
    store.updateNote(id, data)
  )

  ipcMain.handle('notes:delete', (_e, id: string) => store.deleteNote(id))

  ipcMain.handle('tags:get-all', () => store.getAllTags())

  ipcMain.handle('tags:create', (_e, name: string) => store.createTag(name))

  ipcMain.handle('tags:delete', (_e, id: string) => store.deleteTag(id))
}
