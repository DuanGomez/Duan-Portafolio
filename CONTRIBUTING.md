# Cómo trabajar en este repo

## Requisitos

- Node 20.11 o más (`nvm use` toma la versión de `.nvmrc`)
- `npm ci` para instalar exactamente lo del lockfile

## Scripts

| Script               | Qué hace                                                    |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Servidor local con recarga en caliente                      |
| `npm run check`      | Todo lo que corre CI: formato, lint, tipos, pruebas y build |
| `npm run test:watch` | Pruebas en modo observador                                  |
| `npm run coverage`   | Pruebas con cobertura (mínimo 80 % en líneas)               |

## Ramas y commits

- `main` siempre se puede publicar. Se trabaja en ramas `feat/…`, `fix/…`, `docs/…`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/es/) y un scope válido:
  `room`, `os`, `content`, `shared`, `app`, `ci`, `deps`, `docs`. Ejemplo: `feat(os): comando "abrir" en la terminal`.
- Husky valida en local: `pre-commit` (lint + formato de lo que cambió), `commit-msg` (commitlint) y `pre-push` (tipos + pruebas).

## Reglas del código

1. **Arquitectura por features** (ver `docs/ARCHITECTURE.md`). Una feature solo se importa por su `index.ts`; ESLint lo bloquea.
2. **TypeScript estricto**: sin `any`, sin `!` fuera de las pruebas, `noUncheckedIndexedAccess` activo.
3. **Lógica pura en `model/`** y con pruebas. Los componentes solo pintan y conectan.
4. **El contenido vive en `src/content/`**. Para cambiar un texto o agregar un proyecto no se toca la UI.
5. **Celular primero**: todo cambio visual se revisa a 390 px y con pantalla táctil; los objetivos táctiles miden 44 px o más.
6. **Accesibilidad**: `jsx-a11y` en el lint, foco visible y `prefers-reduced-motion` respetado.

## Agregar un proyecto

1. Copia su logo a `src/assets/logos/<id>.svg` y regístralo en `src/content/logos.ts`.
2. Agrega el proyecto en `src/content/profile.ts`.
3. `npm run check`. El escritorio, el dock, el monitor y la terminal lo toman solos.
