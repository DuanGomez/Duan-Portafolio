# 0001 · Arquitectura por features

- Estado: aceptada
- Fecha: 2026-12-19

## Contexto

El portafolio tiene dos mundos con poca relación entre sí (un cuarto 3D y un sistema operativo de mentiras) y un contenido que cambia más seguido que el código.

## Decisión

Organizar por feature (`room`, `os`) con capas internas `model / scene|apps / ui`, más `content` y `shared` sin dominio. Cada feature expone un `index.ts` y ESLint prohíbe saltárselo.

## Consecuencias

- Agregar un proyecto es tocar solo `content/`.
- La lógica (cámara, ventanas, terminal) es pura y tiene pruebas sin navegador.
- Un poco más de archivos que una app plana.
