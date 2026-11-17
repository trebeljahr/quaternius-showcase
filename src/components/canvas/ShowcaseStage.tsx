import { ContactShadows } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
  Box3,
  type BufferGeometry,
  type Group,
  type Object3D,
  type PerspectiveCamera,
  Sphere,
  Vector3,
} from "three";

// Light directions of drei's "rembrandt" preset, scaled by the model's radius.
const MAIN_LIGHT = [1, 2, 1];
const FILL_LIGHT = [-2, -0.5, -2];

type Controls = { target: Vector3; update: () => void };

const meshBox = new Box3();

/**
 * Box3.setFromObject as three r146 did it: each mesh's geometry box in world
 * space. Since r151 three poses skinned meshes by their bones first, and the
 * bones of these gltfjsx models are not posed until the first animation frame,
 * which made some models measure many times their size.
 */
function boxOfGeometry(root: Object3D) {
  const box = new Box3();
  root.traverse((object) => {
    const geometry = (object as Object3D & { geometry?: BufferGeometry }).geometry;
    if (!geometry) return;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    meshBox.copy(geometry.boundingBox).applyMatrix4(object.matrixWorld);
    box.union(meshBox);
  });
  return box;
}

/**
 * The staging drei's <Stage> did up to drei 9.40: put the model on the floor,
 * light it, drop a contact shadow under it and frame it with the camera.
 *
 * drei 10's <Stage> frames through <Bounds>, which fits the model edge to edge
 * and only measures again when its cacheKey changes, so stepping to the next
 * model kept the first one's framing. This keeps the old framing and measures
 * every model that `modelKey` names.
 *
 * Light intensities are the old ones times π with no distance falloff: three
 * r155 switched to physically based light units, and this keeps the old look.
 */
export function ShowcaseStage({
  children,
  modelKey,
  intensity = 0.5,
}: {
  children: ReactNode;
  modelKey: string | undefined;
  intensity?: number;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const controls = useThree((state) => state.controls) as unknown as Controls | null;
  const outer = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const [{ radius, width, height }, set] = useState({ radius: 0, width: 0, height: 0 });

  // biome-ignore lint/correctness/useExhaustiveDependencies: measure again for every model
  useLayoutEffect(() => {
    outer.current.position.set(0, 0, 0);
    outer.current.updateWorldMatrix(true, true);
    const box = boxOfGeometry(inner.current);
    if (box.isEmpty()) return;
    const center = box.getCenter(new Vector3());
    const sphere = box.getBoundingSphere(new Sphere());
    const boxHeight = box.max.y - box.min.y;
    set({ radius: sphere.radius, width: box.max.x - box.min.x, height: boxHeight });
    outer.current.position.set(-center.x, -center.y + boxHeight / 2, -center.z);
  }, [modelKey, children]);

  useLayoutEffect(() => {
    if (!radius) return;
    const y = radius / (height > width ? 1.5 : 2.5);
    camera.position.set(0, radius * 0.5, radius * 2.5);
    camera.near = 0.1;
    camera.far = Math.max(5000, radius * 4);
    camera.updateProjectionMatrix();
    camera.lookAt(0, y, 0);
    if (controls) {
      controls.target.set(0, y, 0);
      controls.update();
    }
  }, [camera, controls, radius, height, width]);

  return (
    <group>
      <group ref={outer}>
        <group ref={inner}>{children}</group>
      </group>
      <ContactShadows scale={radius * 2} far={radius / 2} blur={2} opacity={0.5} />
      <ambientLight intensity={(intensity / 3) * Math.PI} />
      <spotLight
        penumbra={1}
        position={MAIN_LIGHT.map((v) => v * radius) as [number, number, number]}
        intensity={intensity * 2 * Math.PI}
        decay={0}
        castShadow
      />
      <pointLight
        position={FILL_LIGHT.map((v) => v * radius) as [number, number, number]}
        intensity={intensity * Math.PI}
        decay={0}
      />
    </group>
  );
}
