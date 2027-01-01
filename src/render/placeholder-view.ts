/**
 * A plain computed sky and ground, enough to confirm that a headset session
 * draws and that the horizon is level. Real panoramas arrive in phase 03.
 */
import {
  BackSide,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from 'three';
import type { Releasable } from './xr-controller';

const SKY = new Color('#5d7f99');
const HORIZON = new Color('#b9c6cc');
const GROUND = new Color('#2c3430');

export async function startPlaceholderView(session: XRSession): Promise<Releasable> {
  const renderer = new WebGLRenderer({ antialias: true });
  const geometry = new SphereGeometry(10, 64, 32);
  const material = new MeshBasicMaterial({ vertexColors: true, side: BackSide });

  function release(): void {
    void renderer.setAnimationLoop(null);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  try {
    const positions = geometry.getAttribute('position');
    const colors: number[] = [];
    const color = new Color();
    for (let i = 0; i < positions.count; i++) {
      const height = positions.getY(i) / 10;
      color.copy(HORIZON).lerp(height > 0 ? SKY : GROUND, Math.min(1, Math.abs(height) * 4));
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));

    const scene = new Scene();
    const sphere = new Mesh(geometry, material);
    scene.add(sphere);
    const camera = new PerspectiveCamera();

    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    await renderer.xr.setSession(session);
    void renderer.setAnimationLoop(() => renderer.render(scene, camera));
  } catch (error) {
    release();
    throw error;
  }

  return { release };
}
