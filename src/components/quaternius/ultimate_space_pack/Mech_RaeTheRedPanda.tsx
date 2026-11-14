import { useAnimations, useGLTF } from "@react-three/drei";
import { type ThreeElements, useGraph } from "@react-three/fiber";
import React from "react";
import type * as THREE from "three";
import { type GLTF, SkeletonUtils } from "three-stdlib";
import { GenericAnimationController } from "@/components/canvas/GenericAnimationController";

type ActionName =
  | "Dance"
  | "Death"
  | "Hello"
  | "HitRecieve_1"
  | "HitRecieve_2"
  | "Idle"
  | "Jump"
  | "Jump_Landing"
  | "Jump_NoHeight"
  | "Kick"
  | "No"
  | "Pickup"
  | "Run"
  | "Shoot_Big"
  | "Shoot_Small"
  | "Walk"
  | "Yes";

interface _GLTFAction extends THREE.AnimationClip {
  name: ActionName;
}

type GLTFResult = GLTF & {
  nodes: {
    RaeTheRedPanda: THREE.SkinnedMesh;
    Body: THREE.Bone;
    FootL: THREE.Bone;
    FootR: THREE.Bone;
  };
  materials: {
    Atlas: THREE.MeshStandardMaterial;
  };
};

export default function Model(props: ThreeElements["group"]) {
  const group = React.useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(
    "/glb/ultimate_space_pack/Mech_RaeTheRedPanda-transformed.glb",
  );
  const clone = React.useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { nodes, materials } = useGraph(clone) as unknown as GLTFResult;
  const { actions } = useAnimations(animations, group);
  return (
    <group ref={group} {...props} dispose={null}>
      <GenericAnimationController actions={actions} />

      <group name="Scene">
        <group name="RobotArmature">
          <primitive object={nodes.Body} />
          <primitive object={nodes.FootL} />
          <primitive object={nodes.FootR} />
        </group>
        <skinnedMesh
          name="RaeTheRedPanda"
          geometry={nodes.RaeTheRedPanda.geometry}
          material={materials.Atlas}
          skeleton={nodes.RaeTheRedPanda.skeleton}
        />
      </group>
    </group>
  );
}

useGLTF.preload("/glb/ultimate_space_pack/Mech_RaeTheRedPanda-transformed.glb");
