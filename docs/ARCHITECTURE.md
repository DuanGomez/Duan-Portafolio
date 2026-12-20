# Arquitectura

```
src/
├── app/            Composición: une las features y el scroll
├── content/        Datos del portafolio (perfil, proyectos, logos) — sin UI
├── shared/         Utilidades sin dominio: math, scroll, hooks, UI base
└── features/
    ├── room/       El cuarto 3D
    │   ├── model/  Lógica pura: recorrido de cámara, textos, estado del cuarto
    │   ├── scene/  Componentes React Three Fiber (piso, escritorio, decoración, luces, cámara)
    │   └── ui/     Capa HTML encima del 3D: textos, barra superior, tooltip
    └── os/         DuanOS, el escritorio dentro del monitor
        ├── model/  Gestor de ventanas (zustand) y parser de la terminal (función pura)
        ├── apps/   Contenido de cada ventana + registro de apps
        └── ui/     Escritorio, dock y marco de ventana
```

## Reglas de dependencia

```
app → features → shared, content
features/room → features/os   (solo por su index público, para abrir un proyecto desde un póster)
shared, content → nada de features
```

`no-restricted-imports` en ESLint impide importar archivos internos de otra feature.

## Flujo

1. `useScrollProgress` (shared) expone el scroll de la página como un número 0–1.
2. `CameraRig` lee el scroll **dentro del loop de render** (`readScrollProgress`) y mueve la cámara por una curva Catmull-Rom. El último punto se calcula para que la pantalla del monitor llene justo la vista.
3. La cámara publica su progreso suavizado en `useJourneyStore`. `DuanOS` aparece según ese progreso (no el del scroll), así el fundido ocurre cuando la pantalla ya llena la vista y nunca se corta la animación del cuarto.
4. Las ventanas viven en `useWindowStore`. La terminal devuelve **efectos** (`open`, `clear`) que la UI aplica: así el parser se prueba sin DOM.

## Rendimiento

- **Primer render liviano**: React y la pantalla de carga van en un chunk aparte (~60 kB gzip); three.js y la escena se descargan después, en paralelo.
- **Pantalla de carga real** (`Loader`): etapas _descarga → armado → primeros cuadros_; bloquea el scroll hasta que el cuarto está listo y se rinde a los 15 s para no dejar a nadie esperando.
- **Render a demanda** (`frameloop="demand"`): solo se dibuja cuando la cámara se mueve, el mouse se mueve o hay una animación; las animaciones de ambiente corren a 20–30 fps, no a 60.
- **Pausa total** con el escritorio a pantalla completa (`frameloop="never"`).
- **Nitidez**: texturas dibujadas al doble de resolución, lente con supermuestreo (1,25×) y hasta 2× de densidad de píxeles en celular.
- **Medición honesta** (`model/motion.ts`): el monitor de rendimiento solo mide cuadros seguidos de movimiento; los cuadros de ambiente a 30 fps no cuentan como lentitud.
- **Calidad por equipo** (`model/quality.ts`): núcleos, memoria y ahorro de datos eligen _low / medium / high_ (resolución, sombras, antialias); si faltan cuadros baja sola.

## Celular: modo 360

En pantallas táctiles no hay recorrido por scroll: estás parado dentro del cuarto y miras
alrededor como en un video 360 (arrastre con inercia, pellizco, giroscopio opcional) con una
lente ojo de pez. Tocar un objeto gira la cámara hacia él y muestra su tarjeta. Ver `docs/adr/0004`.

- `layoutFor` elige un recorrido de cámara vertical cuando la pantalla es angosta.
- En ≤ 700 px las ventanas son hojas a pantalla completa y los íconos una cuadrícula de 4.
- En celular arranca sin sombras de la lámpara y con resolución máxima de 1.5×.
- Márgenes con `env(safe-area-inset-*)` para notch y barra de gestos.
- Si no hay WebGL o la escena falla, un `ErrorBoundary` deja un fondo plano y el escritorio sigue funcionando.

Decisiones de fondo en `docs/adr/`.
