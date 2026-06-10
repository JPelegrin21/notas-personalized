import { contextBridge, ipcRenderer } from 'electron'
import type { Note, Tag } from '@shared/types'

contextBridge.exposeInMainWorld('api', {
  notes: {
    getAll: (): Promise<Note[]> => ipcRenderer.invoke('notes:get-all'),
    create: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'order'>): Promise<Note> =>
      ipcRenderer.invoke('notes:create', data),
    update: (id: string, data: Partial<Note>): Promise<Note | null> =>
      ipcRenderer.invoke('notes:update', id, data),
    delete: (id: string): Promise<boolean> => ipcRenderer.invoke('notes:delete', id)
  },
  tags: {
    getAll: (): Promise<Tag[]> => ipcRenderer.invoke('tags:get-all'),
    create: (name: string): Promise<Tag> => ipcRenderer.invoke('tags:create', name),
    delete: (id: string): Promise<boolean> => ipcRenderer.invoke('tags:delete', id)
  }
})
