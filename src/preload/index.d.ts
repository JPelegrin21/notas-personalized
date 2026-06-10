import type { Note, Tag } from '@shared/types'

declare global {
  interface Window {
    api: {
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
  }
}
