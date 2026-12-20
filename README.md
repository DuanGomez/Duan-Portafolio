# Duan-Portafolio

Mi portafolio: entras a mi cuarto en 3D, bajas, la cámara se mete al monitor y terminas dentro de **DuanOS**, un escritorio con mis 12 proyectos, mi experiencia y una terminal que responde.

**En vivo:** https://duangomez.pages.dev

## Stack

React 18 · TypeScript estricto · React Three Fiber · zustand · Vite · Vitest + Testing Library · ESLint (typescript-eslint strict, jsx-a11y) · Prettier · Husky + commitlint · GitHub Actions · Cloudflare Pages

## Correrlo

```bash
nvm use
npm ci
npm run dev
```

`npm run check` corre lo mismo que CI.

## Qué hay adentro

- **Cuarto 3D** hecho a mano con primitivas: escritorio, monitor que muestra DuanOS en miniatura, lámpara que se prende y apaga, planta que gira, repisa con el cubo de Dcodea, pósters de mis proyectos y una ventana a Medellín de noche.
- **Cámara por scroll** con dos recorridos: uno horizontal y otro para celular.
- **DuanOS**: ventanas arrastrables (hojas a pantalla completa en celular), íconos con los logos reales de cada proyecto, dock y una terminal (`ayuda`, `proyectos`, `abrir brackit`, `contacto`…).
- **Optimizado**: pantalla de carga con progreso, render solo cuando algo se mueve, calidad según el equipo y 3D en pausa dentro del escritorio.
- **Modo 360 en celular**: estás dentro del cuarto, arrastras o mueves el celular para mirar alrededor, con lente ojo de pez; tocas la cama, el clóset, la puerta o los pósters.
- **Celular primero**: zonas seguras del notch, objetivos de 44 px y calidad gráfica que se ajusta sola.
- **Sin WebGL** también funciona: queda el escritorio con todo el contenido.

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md) y [decisiones (ADR)](docs/adr)
- [Cómo contribuir](CONTRIBUTING.md)
- [Seguridad](SECURITY.md)

## Licencia

Código bajo [MIT](LICENSE). Los logos y nombres de los proyectos son de Duan Gómez / Dcodea.
