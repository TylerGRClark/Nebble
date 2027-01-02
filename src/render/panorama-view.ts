/** Draws one prepared panorama in a headset session. */
import {
  LinearMipmapLinearFilter,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from 'three';
import { createPanoramaSphere } from './sphere';
import type { Releasable } from './xr-controller';

/**
 * @param picture decoded upside down, as WebGL reads it. It stays owned by the
 * caller, so that the same place can be entered again.
 */
export async function startPanoramaView(
  session: XRSession,
  picture: ImageBitmap,
  yawDeg: number,
): Promise<Releasable> {
  const renderer = new WebGLRenderer();
  const texture = new Texture(picture);
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.needsUpdate = true;
  const sphere = createPanoramaSphere(texture, yawDeg);

  const lost = () => void session.end();
  renderer.domElement.addEventListener('webglcontextlost', lost);

  function release(): void {
    renderer.domElement.removeEventListener('webglcontextlost', lost);
    void renderer.setAnimationLoop(null);
    sphere.geometry.dispose();
    sphere.material.dispose();
    texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  try {
    if (picture.width > renderer.capabilities.maxTextureSize) {
      throw new Error('the picture is larger than this device can draw');
    }
    const scene = new Scene();
    scene.add(sphere);
    const camera = new PerspectiveCamera();
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    // A still photograph gains nothing from blurring the edges of the view.
    renderer.xr.setFoveation(0);
    await renderer.xr.setSession(session);
    void renderer.setAnimationLoop(() => {
      // The scenery is far away: turning the head moves it, leaning does not.
      sphere.position.setFromMatrixPosition(renderer.xr.getCamera().matrixWorld);
      renderer.render(scene, camera);
    });
  } catch (error) {
    release();
    throw error;
  }

  return { release };
}
