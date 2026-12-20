/** Coordenadas compartidas de la escena (metros; el piso está en y = 0). */
export const LAMP_POSITION: [number, number, number] = [-1.35, 1.62, -4.05];

/** Pantalla del monitor: la cámara termina justo frente a ella. */
export const SCREEN = { center: [0.5, 1.4, -4.517] as const, width: 1.28, height: 0.72 };

/**
 * Cuarto cerrado del modo 360. En computador solo se ven las paredes del fondo y la
 * izquierda (vista de maqueta); en celular se cierra con estas paredes.
 */
export const ROOM = { left: -5, right: 3.2, back: -5, front: 2.6, height: 4.2 } as const;

/** Dónde estás parado en el modo 360 y hacia dónde miras al empezar. */
export const STANDING_POINT = [0.5, 1.6, 0.1] as const;
export const FIRST_LOOK = [0.4, 1.3, -4.4] as const;
