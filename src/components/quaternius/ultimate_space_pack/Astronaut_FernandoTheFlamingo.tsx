import { useAnimations, useGLTF } from "@react-three/drei";
import { type ThreeElements, useGraph } from "@react-three/fiber";
import React from "react";
import type * as THREE from "three";
import { type GLTF, SkeletonUtils } from "three-stdlib";
import { GenericAnimationController } from "@/components/canvas/GenericAnimationController";

type ActionName =
  | "Death"
  | "Duck"
  | "HitReact"
  | "Idle"
  | "Idle_Gun"
  | "Jump"
  | "Jump_Idle"
  | "Jump_Land"
  | "No"
  | "Punch"
  | "Run"
  | "Run_Gun"
  | "Run_Gun_Shoot"
  | "Walk"
  | "Walk_Gun"
  | "Wave"
  | "Weapon"
  | "Yes";

interface _GLTFAction extends THREE.AnimationClip {
  name: ActionName;
}

type GLTFResult = GLTF & {
  nodes: {
    Pistol: THREE.Mesh;
    FernandoTheFlamingo: THREE.SkinnedMesh;
    Root: THREE.Bone;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

export default function Model(props: ThreeElements["group"]) {
  const group = React.useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(
    "/glb/ultimate_space_pack/Astronaut_FernandoTheFlamingo-transformed.glb",
  );
  const clone = React.useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { nodes, materials } = useGraph(clone) as unknown as GLTFResult;
  const { actions } = useAnimations(animations, group);
  return (
    <group ref={group} {...props} dispose={null}>
      <GenericAnimationController actions={actions} />
      <group name="Scene">
        <primitive object={nodes.Root} />
        <skinnedMesh
          name="FernandoTheFlamingo"
          geometry={nodes.FernandoTheFlamingo.geometry}
          material={materials.Atlas}
          skeleton={nodes.FernandoTheFlamingo.skeleton}
        />
      </group>
    </group>
  );
}

useGLTF.preload("/glb/ultimate_space_pack/Astronaut_FernandoTheFlamingo-transformed.glb");
