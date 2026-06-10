# notas-personalized

App de notas local estilo Google Keep. Electron + React en desktop; arquitectura pensada para port mobile futuro (React Native / Capacitor).

## Stack

- **Runtime**: Electron 28+
- **UI**: React 18 + TypeScript
- **Estilos**: Tailwind CSS
- **Build**: Vite + electron-vite
- **Persistencia**: archivos JSON locales via `electron-store` (no base de datos)
- **Tests**: Vitest (lógica de negocio), sin tests E2E por ahora

## Estructura del proyecto

```
src/
  main/          # Proceso principal de Electron (Node)
    index.ts     # Entry point
    store.ts     # Lectura/escritura de notas con electron-store
    ipc.ts       # Handlers IPC (bridge main ↔ renderer)
  renderer/      # React app (proceso renderer)
    App.tsx
    components/
    hooks/
    types/       # Tipos compartidos (Note, Tag, etc.)
```

**Regla clave**: la lógica de negocio (filtros, ordenación, mutaciones de notas) vive en `renderer/hooks/` o `renderer/lib/`, nunca dispersa en componentes. Esto facilita el port mobile.

## Modelo de datos

```ts
interface Note {
  id: string          // uuid v4
  title: string
  content: string     // texto plano (MVP); markdown en futuro
  color: NoteColor    // 'default' | 'red' | 'yellow' | 'green' | 'blue' | 'purple'
  tags: string[]      // ids de tags
  pinned: boolean
  createdAt: string   // ISO 8601
  updatedAt: string
  archived: boolean
}

interface Tag {
  id: string
  name: string
  color?: string
}
```

## Funcionalidades del MVP

- [ ] Crear / editar / borrar notas
- [ ] Asignar color a cada nota
- [ ] Fijar notas (pin) — aparecen arriba
- [ ] Etiquetar con tags, filtrar por tag
- [ ] Archivar notas (ocultar sin borrar)
- [ ] Búsqueda por texto
- [ ] Vista grid o lista

Fuera de MVP: markdown, imágenes adjuntas, sincronización, colaboración.

## IPC (comunicación main ↔ renderer)

Toda la comunicación usa canales IPC tipados definidos en `src/main/ipc.ts`. El renderer nunca accede directamente al filesystem. Los canales siguen el patrón `notes:get`, `notes:create`, `notes:update`, `notes:delete`, `tags:*`.

## Convenciones de código

- Commits atómicos: un commit por cambio lógico.
- Antes de añadir una dependencia nueva, preguntar.
- No añadir abstracciones sin un segundo caso de uso concreto.
- Componentes: PascalCase. Hooks: `use` prefix. Utilidades puras: camelCase.
- Tipos en `src/renderer/types/` o `src/shared/types/` si se usan en main también.

## Port mobile (consideraciones futuras)

- La capa de UI (React) debería ser portable a React Native con cambios mínimos si se mantiene la lógica en hooks.
- `electron-store` deberá reemplazarse por AsyncStorage o SQLite en mobile — mantener el acceso a persistencia detrás de una interfaz (`StorageAdapter`).
- No usar APIs de Electron directamente en componentes; siempre pasar por hooks que abstraigan el transporte.
