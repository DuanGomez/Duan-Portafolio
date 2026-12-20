/**
 * Si la cámara se está moviendo de forma continua. Lo escriben los controladores de
 * cámara en cada cuadro y lo lee el monitor de rendimiento: solo mide cuadros seguidos.
 * Los cuadros de las animaciones de ambiente (a 20–30 fps a propósito) no cuentan como lentos.
 */
export const motion = { active: false };
