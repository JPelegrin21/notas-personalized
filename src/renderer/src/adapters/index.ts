import type { Note, Tag } from '@shared/types'

// Interfaz que cualquier plataforma debe implementar.
// Electron usa window.api (IPC). Capacitor usará sus propios plugins.
export interface StorageAdapter {
  notes: {
    getAll(): Promise<Note[]>
    create(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'order'>): Promise<Note>
    update(id: string, data: Partial<Note>): Promise<Note | null>
    delete(id: string): Promise<boolean>
  }
  tags: {
    getAll(): Promise<Tag[]>
    create(name: string): Promise<Tag>
    delete(id: string): Promise<boolean>
  }
}

// En Electron, window.api satisface StorageAdapter directamente.
// Para Capacitor: crear CapacitorAdapter que implemente la misma interfaz y pasarlo aquí.
export function getAdapter(): StorageAdapter {
  if (typeof window !== 'undefined' && 'api' in window) {
    return window.api as StorageAdapter
  }
  throw new Error('No hay adaptador de storage disponible para esta plataforma.')
}
