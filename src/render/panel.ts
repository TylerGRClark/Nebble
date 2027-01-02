/** Two large buttons fixed in the world, and the rays that point at them. */
import {
  CanvasTexture,
  Euler,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  SRGBColorSpace,
  Vector3,
  type Object3D,
  type Texture,
} from 'three';
import type { MenuState, MenuTarget } from '../session/menu';

const DISTANCE = 1.6;
const BELOW_EYES = Math.tan((12 * Math.PI) / 180) * DISTANCE;

export function drawLabel(text: string): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#10161c';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#e8eef2';
  context.font = '600 80px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createPanel(label: (text: string) => Texture = drawLabel) {
  const group = new Group();
  group.visible = false;
  const geometry = new PlaneGeometry(0.44, 0.165);
  const textures = { stay: label('Stay'), resume: label('Resume'), leave: label('Leave') };

  function button(target: 'stay' | 'leave', x: number) {
    const material = new MeshBasicMaterial({ map: textures[target], toneMapped: false });
    const mesh = new Mesh(geometry, material);
    mesh.position.x = x;
    mesh.name = target;
    group.add(mesh);
    return mesh;
  }
  const stay = button('stay', -0.25);
  const leave = button('leave', 0.25);
  const raycaster = new Raycaster();

  return {
    object: group,
    /** Places the panel where the viewer is looking, then leaves it there. */
    show(state: MenuState, head: Object3D): void {
      if (state === 'closed') {
        group.visible = false;
        return;
      }
      stay.material.map = state === 'interrupted' ? textures.resume : textures.stay;
      if (group.visible) return;
      const position = new Vector3();
      const rotation = new Quaternion();
      head.matrixWorld.decompose(position, rotation, new Vector3());
      const yaw = new Euler().setFromQuaternion(rotation, 'YXZ').y;
      group.position.set(
        position.x - Math.sin(yaw) * DISTANCE,
        position.y - BELOW_EYES,
        position.z - Math.cos(yaw) * DISTANCE,
      );
      group.rotation.set(0, yaw, 0);
      group.visible = true;
      group.updateMatrixWorld(true);
    },
    /** The button a controller points along its -Z axis, if any. */
    target(controller: Object3D): MenuTarget {
      if (!group.visible) return undefined;
      const origin = new Vector3().setFromMatrixPosition(controller.matrixWorld);
      const direction = new Vector3(0, 0, -1).transformDirection(controller.matrixWorld);
      raycaster.set(origin, direction);
      return raycaster.intersectObjects([stay, leave])[0]?.object.name as MenuTarget;
    },
    /** The next `show` places the panel afresh. */
    recentre(): void {
      group.visible = false;
    },
    release(): void {
      geometry.dispose();
      stay.material.dispose();
      leave.material.dispose();
      Object.values(textures).forEach((texture) => texture.dispose());
    },
  };
}
