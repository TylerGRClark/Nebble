/** Draws one prepared panorama in a headset session. */
import {
  BufferGeometry,
  Line,
  LineBasicMaterial,
  LinearMipmapLinearFilter,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { ViewSound } from '../audio/scene-sound';
import { createMenu } from '../session/menu';
import { createPanel } from './panel';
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
  sound: ViewSound,
): Promise<Releasable> {
  const renderer = new WebGLRenderer();
  const texture = new Texture(picture);
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.needsUpdate = true;
  const sphere = createPanoramaSphere(texture, yawDeg);

  const panel = createPanel();
  const menu = createMenu({
    pauseSound: () => sound.pause(),
    resumeSound: () => sound.resume(),
    recentre: () => panel.recentre(),
    leave: () => void session.end(),
  });
  const rayGeometry = new BufferGeometry().setFromPoints([new Vector3(), new Vector3(0, 0, -2)]);
  const rayMaterial = new LineBasicMaterial({ color: '#e8eef2' });
  const controllers = [0, 1].map((index) => {
    const controller = renderer.xr.getController(index);
    controller.add(new Line(rayGeometry, rayMaterial));
    controller.addEventListener('select', () => menu.select(panel.target(controller)));
    return controller;
  });
  // A hidden or blurred session means the viewer is elsewhere.
  const visibility = () => {
    if (session.visibilityState !== 'visible') menu.interrupt();
    // The viewer may have turned or recentred while away.
    else panel.recentre();
  };
  session.addEventListener('visibilitychange', visibility);

  const lost = () => void session.end();
  renderer.domElement.addEventListener('webglcontextlost', lost);

  function release(): void {
    sound.stop();
    session.removeEventListener('visibilitychange', visibility);
    renderer.domElement.removeEventListener('webglcontextlost', lost);
    panel.release();
    rayGeometry.dispose();
    rayMaterial.dispose();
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
    scene.add(sphere, panel.object, ...controllers);
    const camera = new PerspectiveCamera();
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    // A still photograph gains nothing from blurring the edges of the view.
    renderer.xr.setFoveation(0);
    await renderer.xr.setSession(session);
    sound.start();
    void renderer.setAnimationLoop(() => {
      // The scenery is far away: turning the head moves it, leaning does not.
      sphere.position.setFromMatrixPosition(renderer.xr.getCamera().matrixWorld);
      panel.show(menu.state(), renderer.xr.getCamera());
      for (const controller of controllers) {
        controller.children[0]!.visible = menu.state() !== 'closed';
      }
      renderer.render(scene, camera);
    });
  } catch (error) {
    release();
    throw error;
  }

  return { release };
}
