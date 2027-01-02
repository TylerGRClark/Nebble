/** An equirectangular picture seen from the middle of a sphere. */
import { Mesh, MeshBasicMaterial, SphereGeometry, type Texture } from 'three';

/**
 * @param yawDeg heading shown straight ahead, measured to the right of the
 * picture's centre.
 */
export function createPanoramaSphere(texture: Texture | null, yawDeg: number) {
  const geometry = new SphereGeometry(10, 64, 48);
  // Turn the sphere inside out so the picture is not mirrored from within.
  geometry.scale(-1, 1, 1);
  const material = new MeshBasicMaterial({ map: texture, toneMapped: false });
  const mesh = new Mesh(geometry, material);
  // The centre of the picture starts on the left; bring it ahead (-Z).
  mesh.rotation.y = -Math.PI / 2 + (yawDeg * Math.PI) / 180;
  return mesh;
}
