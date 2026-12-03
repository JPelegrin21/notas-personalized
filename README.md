# Notas

Aplicación de escritorio de notas al estilo **Google Keep**, construida con **Electron + React + TypeScript**. Funciona 100 % en local: las notas se guardan en un archivo JSON en tu equipo, sin cuentas ni servidores.

## Funcionalidades

- Crear, editar y borrar notas
- 6 colores por nota
- Fijar notas (aparecen siempre arriba)
- Etiquetas: crear, asignar a notas y filtrar por etiqueta
- Archivar notas sin borrarlas
- Búsqueda por título y contenido
- **Reordenar con drag & drop** implementado a mano con Pointer Events (umbral de arrastre, "fantasma" que sigue al cursor e indicador de inserción). El orden usa índices fraccionarios, así que mover una nota solo reescribe esa nota.

## Arquitectura

```
src/
  main/       Proceso principal de Electron: ventana, IPC y persistencia (store.ts)
  preload/    contextBridge: expone una API tipada (window.api) al renderer
  renderer/   App React: componentes, hooks y adaptadores de almacenamiento
  shared/     Tipos compartidos (Note, Tag, NotesStore)
```

- **Aislamiento**: el renderer nunca toca el sistema de archivos; todo pasa por canales IPC tipados (`notes:get-all`, `notes:create`, `tags:delete`…).
- **Patrón adaptador**: la UI depende de una interfaz `StorageAdapter`, no de Electron. Esto deja preparado un futuro port a móvil (Capacitor) sin tocar los componentes.
- **Lógica en hooks**: filtros, ordenación y mutaciones viven en `useNotes`, no repartidos por los componentes.
- **Persistencia**: en la versión portable el JSON viaja junto al `.exe` (carpeta `data/`); con el instalador se guarda en `Documentos/Notas`.

## Ejecutar

```bash
npm install
npm run dev      # desarrollo con recarga en caliente
npm run dist     # genera instalador NSIS y ejecutable portable para Windows
```

## Stack

Electron 28 · React 18 · TypeScript (strict) · Tailwind CSS · Vite / electron-vite · electron-builder
