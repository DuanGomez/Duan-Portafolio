import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import {
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three';
import { lens } from '../model/viewStore';

/**
 * La lente agranda el centro hasta 1 + k veces: la textura intermedia se dibuja más grande
 * para que ese centro no se vea pixeleado.
 */
const SUPERSAMPLE = 1.25;

/** Mismo cálculo que `barrel` en lookMath.ts: lo que ves es lo que tocas. */
const fragment = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float k;
  uniform float aspect;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    vec2 q = vec2(p.x * aspect, p.y) / length(vec2(aspect, 1.0));
    float f = (1.0 + k * dot(q, q)) / (1.0 + k);
    vec2 uv = p * f * 0.5 + 0.5;
    vec4 color = texture2D(tDiffuse, uv);
    float v = smoothstep(1.25, 0.55, length(q) * 1.15);
    gl_FragColor = vec4(color.rgb * mix(1.0, v, k * 1.4), 1.0);
    #include <colorspace_fragment>
  }
`;
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/**
 * Lente ojo de pez del modo 360: dibuja la escena en una textura y la pinta deformada
 * (barril + viñeta). Toma el control del render con prioridad 1.
 */
export const Fisheye = ({ samples }: { samples: number }) => {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const target = useMemo(() => new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples }), [samples]);
  const pass = useMemo(() => {
    const uniforms = { tDiffuse: { value: target.texture }, k: { value: 0 }, aspect: { value: 1 } };
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      depthTest: false,
      depthWrite: false,
    });
    const scene = new Scene();
    scene.add(new Mesh(new PlaneGeometry(2, 2), material));
    return { scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), material, uniforms };
  }, [target]);

  useEffect(() => {
    target.setSize(Math.round(size.width * dpr * SUPERSAMPLE), Math.round(size.height * dpr * SUPERSAMPLE));
  }, [target, size.width, size.height, dpr]);

  useEffect(
    () => () => {
      target.dispose();
      pass.material.dispose();
    },
    [target, pass],
  );

  useFrame(({ scene, camera }) => {
    pass.uniforms.k.value = lens.k;
    pass.uniforms.aspect.value = size.width / Math.max(1, size.height);
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(pass.scene, pass.camera);
  }, 1);

  return null;
};
