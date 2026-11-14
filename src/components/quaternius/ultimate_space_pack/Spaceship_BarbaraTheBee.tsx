import { useGLTF } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import type * as THREE from "three";
import type { GLTF } from "three-stdlib";

type GLTFResult = GLTF & {
  nodes: {
    Spaceship_BarbaraTheBee: THREE.Mesh;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

export default function Model(props: ThreeElements["group"]) {
  const { nodes, materials } = useGLTF(
    "/glb/ultimate_space_pack/Spaceship_BarbaraTheBee-transformed.glb",
  ) as unknown as GLTFResult;
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Spaceship_BarbaraTheBee.geometry} material={materials.Atlas} />
    </group>
  );
}

useGLTF.preload("/glb/ultimate_space_pack/Spaceship_BarbaraTheBee-transformed.glb");
