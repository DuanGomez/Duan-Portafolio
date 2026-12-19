# 0003 · Contenido separado del código

- Estado: aceptada
- Fecha: 2026-12-19

## Decisión

Perfil, proyectos y logos viven en `src/content/` con tipos estrictos (`Project`, `Profile`). Los logos son los reales de cada repo (favicon o marca de la app) y se importan como assets, así Vite los optimiza y les pone hash.

## Consecuencias

- El escritorio, el dock, la pantalla del monitor, los pósters y la terminal salen de la misma fuente.
- Un error de datos (falta un logo, un color mal escrito) lo detecta TypeScript.
