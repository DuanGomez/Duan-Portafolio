# 0004 · Modo 360 en celular

- Estado: aceptada
- Fecha: 2026-12-20

## Contexto

En celular el recorrido por scroll se veía como una imagen quieta y pequeña: la vista de
maqueta está pensada para pantallas anchas. Se quería la sensación de un video 360: estar
dentro del cuarto y mirar alrededor.

## Decisión

En pantallas táctiles de hasta 1024 px (`useTouchDevice`) el cuarto cambia a **modo `look`**:

- La cámara queda parada en el cuarto (`STANDING_POINT`) y se orienta por ángulos
  (`model/lookMath.ts`): arrastre con inercia, pellizco para el campo de visión y giroscopio opcional.
- El cuarto se cierra (`ClosedRoom`): paredes que faltan, techo, cama, mesa de noche, clóset,
  puerta, guitarra y tres pósters más.
- Una lente ojo de pez (`Fisheye`, distorsión de barril + viñeta) da el look de cámara 360.
  Los toques pasan por la misma función `barrel`, así lo que tocas es lo que ves.
- Entrar al monitor es una animación de 1,5 s (fases en `viewStore`) que termina con la
  pantalla llenando la vista y la lente en cero, y ahí se funde con DuanOS.
- Sin sombras en este modo: la lente ya es una pasada extra.

En computador se mantiene el recorrido por scroll (`tour`).

## Consecuencias

- Dos controladores de cámara (`CameraRig`, `LookRig`) que comparten escena y destino.
- `viewStore.enter()` / `exit()` abstraen cómo se entra y se sale según el modo.
- iOS pide permiso para el giroscopio: solo se pide al tocar el botón.
