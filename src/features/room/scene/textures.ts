import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';
import type { Project } from '@/content';

/** Imágenes ya cargadas, por URL. El dibujo debe funcionar también sin ellas (primer pintado). */
export type Images = ReadonlyMap<string, HTMLImageElement>;
type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, images: Images) => void;

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });

/** Generador pseudoaleatorio con semilla: las texturas salen iguales en cada carga. */
export const seeded = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Resolución de las texturas dibujadas: el doble del tamaño lógico. De cerca (en el modo
 * 360 la lente agranda el centro) los textos y logos se ven nítidos.
 */
export const TEXTURE_SCALE = 2;

/**
 * Crea una textura a partir de un dibujo en canvas y la libera al desmontar.
 * Si se pasan `imageUrls`, pinta primero sin ellas y repinta cuando cargan.
 */
export const useCanvasTexture = (
  draw: Draw,
  w: number,
  h: number,
  options: { readonly imageUrls?: readonly string[]; readonly setup?: (t: Texture) => void } = {},
): CanvasTexture => {
  const { imageUrls = [], setup } = options;
  const key = imageUrls.join('|');
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w * TEXTURE_SCALE;
    c.height = h * TEXTURE_SCALE;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.setTransform(TEXTURE_SCALE, 0, 0, TEXTURE_SCALE, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      draw(ctx, w, h, new Map());
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    setup?.(t);
    return t;
    // el dibujo es estático: solo depende del tamaño y de las imágenes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, key]);

  useEffect(() => {
    if (!imageUrls.length) return;
    let alive = true;
    void Promise.allSettled(imageUrls.map(loadImage)).then((res) => {
      if (!alive) return;
      const images = new Map<string, HTMLImageElement>();
      res.forEach((r, i) => {
        const url = imageUrls[i];
        if (r.status === 'fulfilled' && url) images.set(url, r.value);
      });
      const canvas = tex.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(TEXTURE_SCALE, 0, 0, TEXTURE_SCALE, 0, 0);
      draw(ctx, w, h, images);
      tex.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex]);

  useEffect(
    () => () => {
      tex.dispose();
    },
    [tex],
  );
  return tex;
};

export const drawWood: Draw = (x, w) => {
  x.fillStyle = '#7a5238';
  x.fillRect(0, 0, w, w);
  for (let i = 0; i < 16; i++) {
    x.fillStyle = i % 2 ? '#6e4932' : '#845a3e';
    x.fillRect(0, i * 32, w, 31);
    x.fillStyle = '#00000022';
    x.fillRect((i * 137) % w, i * 32, 2, 32);
  }
};

export const drawKeyboard: Draw = (x, w, h) => {
  x.fillStyle = '#2a2640';
  x.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 14; c++) {
      x.fillStyle = (r + c) % 7 ? '#d9d3ea' : '#ffb45e';
      x.fillRect(6 + c * 17.5, 8 + r * 21, 14, 16);
    }
};

/** Vista en miniatura de DuanOS: es lo que se ve en el monitor antes de entrar. */
export const drawScreen =
  (projects: readonly Project[]): Draw =>
  (x, w, h, images) => {
    const g = x.createRadialGradient(w * 0.85, h * 0.1, 0, w * 0.85, h * 0.1, w * 1.1);
    g.addColorStop(0, '#ffb45e');
    g.addColorStop(0.34, '#f0607a');
    g.addColorStop(0.7, '#5b3fa8');
    g.addColorStop(1, '#241a4a');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffffd9';
    x.fillRect(0, 0, w, 26);
    x.fillStyle = '#1b1830';
    x.font = '700 16px sans-serif';
    x.fillText('DuanOS', 14, 19);
    projects.forEach((p, i) => {
      const px = 22 + Math.floor(i / 5) * 72;
      const py = 44 + (i % 5) * 72;
      x.save();
      x.beginPath();
      x.roundRect(px, py, 40, 40, 10);
      x.clip();
      const logo = images.get(p.logo);
      if (logo) x.drawImage(logo, px, py, 40, 40);
      else {
        x.fillStyle = p.color;
        x.fillRect(px, py, 40, 40);
      }
      x.restore();
    });
    x.fillStyle = '#f6f3ee';
    x.fillRect(360, 90, 470, 300);
    x.fillStyle = '#e9e4f2';
    x.fillRect(360, 90, 470, 34);
    x.fillStyle = '#1b1830';
    x.font = '700 44px sans-serif';
    x.fillText('Hola, soy Duan.', 384, 180);
    x.font = '22px sans-serif';
    x.fillStyle = '#6a5f86';
    x.fillText('Desarrollador full-stack · Medellín', 384, 220);
    x.fillStyle = '#e8467a';
    x.font = '700 40px sans-serif';
    x.fillText('15+   7   4.º', 384, 300);
    x.fillStyle = '#ffffff59';
    x.fillRect(w / 2 - 230, h - 70, 460, 58);
  };

export const drawPoster =
  (p: Project): Draw =>
  (c, w, h, images) => {
    c.fillStyle = p.color;
    c.fillRect(0, 0, w, h);
    const logo = images.get(p.logo);
    const size = 180;
    const lx = (w - size) / 2;
    const ly = h * 0.4 - size / 2;
    c.save();
    c.beginPath();
    c.roundRect(lx, ly, size, size, 40);
    c.clip();
    if (logo) c.drawImage(logo, lx, ly, size, size);
    else {
      c.fillStyle = '#1b1830';
      c.fillRect(lx, ly, size, size);
    }
    c.restore();
    c.fillStyle = '#1b1830';
    c.textAlign = 'center';
    c.font = '700 46px sans-serif';
    c.fillText(p.name.slice(0, 9), w / 2, h * 0.8);
    c.font = '20px sans-serif';
    c.fillText(p.kind.slice(0, 26), w / 2, h * 0.88);
  };

export const drawDcodea: Draw = (x, w, h) => {
  x.fillStyle = '#1b1830';
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffb45e';
  x.font = '700 150px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('d', w / 2, h / 2 + 8);
};

/** Medellín de noche desde la ventana: laderas con luces. */
export const drawNight: Draw = (x, w, h) => {
  const rnd = seeded(7);
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0d0b25');
  g.addColorStop(0.6, '#2a2058');
  g.addColorStop(1, '#5a3a78');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) {
    x.fillStyle = rnd() < 0.5 ? '#ffffff88' : '#ffffffcc';
    x.fillRect(rnd() * w, rnd() * h * 0.45, 1.6, 1.6);
  }
  x.fillStyle = '#fff3d6';
  x.beginPath();
  x.arc(w * 0.78, h * 0.2, 26, 0, Math.PI * 2);
  x.fill();
  const ridge = (X: number, base: number, amp: number) =>
    base - Math.sin(X * 0.011 + amp) * amp * 1.4 - Math.sin(X * 0.031) * 10;
  const hill = (base: number, amp: number, col: string, dots: number, dc: readonly string[]) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(0, h);
    for (let X = 0; X <= w; X += 8) x.lineTo(X, ridge(X, base, amp));
    x.lineTo(w, h);
    x.fill();
    for (let i = 0; i < dots; i++) {
      const X = rnd() * w;
      const top = ridge(X, base, amp);
      x.fillStyle = dc[i % dc.length] ?? '#ffb45e';
      x.fillRect(X, top + 6 + rnd() * (h - top), 2.4, 2.4);
    }
  };
  hill(h * 0.5, 40, '#1d1840', 260, ['#ffb45e', '#ffd08a']);
  hill(h * 0.66, 28, '#151230', 340, ['#ffa64d', '#ffe2a8', '#ff8a3d']);
  hill(h * 0.86, 14, '#0e0c22', 140, ['#ffd08a', '#9fd0ff']);
};
