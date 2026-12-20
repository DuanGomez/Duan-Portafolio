export interface Caption {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly kicker?: string;
  readonly title: string;
  readonly text: string;
  readonly cue?: string;
}

export const CAPTIONS: readonly Caption[] = [
  {
    id: 'hola',
    from: 0,
    to: 0.16,
    kicker: 'Desarrollador full-stack · Medellín',
    title: 'Hola, soy Duan.',
    text: 'Bienvenido a mi cuarto. Aquí, de noche y con café, construyo software que se siente bien hecho.',
    cue: 'Baja para entrar ↓',
  },
  {
    id: 'stack',
    from: 0.24,
    to: 0.5,
    title: 'Del diseño al despliegue.',
    text: 'Angular, React, Node.js y Java / Spring Boot. Toca los pósters, la lámpara o la ventana: todo tiene algo.',
  },
  {
    id: 'entra',
    from: 0.58,
    to: 0.8,
    title: 'Ahora entra al monitor.',
    text: 'Adentro está todo: 12 proyectos con demo, mi experiencia y una terminal que responde.',
  },
];

export const activeCaption = (progress: number): Caption | undefined =>
  CAPTIONS.find((c) => progress >= c.from && progress <= c.to);

/**
 * Visibilidad del escritorio (0–1) según el progreso de la cámara. Empieza cuando la
 * pantalla ya llena la vista (ver TRAVEL_END), así no se ve el cuarto cortado.
 */
export const desktopVisibility = (progress: number): number => Math.min(1, Math.max(0, (progress - 0.93) / 0.06));
