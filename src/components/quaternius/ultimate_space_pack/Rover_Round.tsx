import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import type * as THREE from "three";
import type { GLTF } from "three-stdlib";

type GLTFResult = GLTF & {
  nodes: {
    Wheel_1: THREE.Mesh;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

export default function Model(props: ThreeElements["group"]) {
  const { nodes, materials } = useGLTF(
    "/glb/ultimate_space_pack/Rover_Round-transformed.glb",
  ) as unknown as GLTFResult;
  return (
    <group {...props} dispose={null}>
      <mesh
        geometry={nodes.Wheel_1.geometry}
        material={materials.Atlas}
        position={[2.4, 0.53, -1.16]}
      />
    </group>
  );
}

useGLTF.preload("/glb/ultimate_space_pack/Rover_Round-transformed.glb");
