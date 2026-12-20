# 0002 · React Three Fiber para el 3D

- Estado: aceptada
- Fecha: 2026-12-19

## Contexto

El prototipo estaba hecho con Three.js imperativo en un solo archivo. Era difícil de mantener y no compartía estado con la UI.

## Decisión

Usar `@react-three/fiber` y `@react-three/drei`: cada objeto del cuarto es un componente, el estado (lámpara, mensajes) vive en zustand y la escena se carga con `React.lazy`.

## Consecuencias

- three.js va en su propio chunk (~176 kB gzip) que el navegador revalida con ETag (sin `immutable`, ver `_headers`). Por eso `chunkSizeWarningLimit` es 800 kB.
- El primer texto aparece antes de que cargue el 3D.
- Sin drei: el control de calidad y de cuadros es propio (`scene/Performance.tsx`) y pesa menos.
