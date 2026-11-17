import { Environment, OrbitControls } from "@react-three/drei";
import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { ShowcaseStage } from "@/components/canvas/ShowcaseStage";
import { WorkerRGBELoader } from "@/components/canvas/WorkerRGBELoader";
import { usePackViewer } from "@/components/PackViewerProvider";

// Served from public/hdri instead of the drei-assets repo on GitHub. No model
// shows until this file arrives, and raw.githubusercontent.com links have
// broken before. Source and license: LICENSES.md.
const ENVIRONMENT_URL = "/hdri/potsdamer_platz_1k.hdr";

// Its own component, so it suspends next to the model instead of in front of
// it: the .hdr and the first .glb download at the same time.
function StudioEnvironment() {
  const map = useLoader(WorkerRGBELoader, ENVIRONMENT_URL);
  return <Environment map={map} />;
}

/**
 * The scene contents. Everything DOM lives in components/dom/PackNav, outside
 * the Canvas, so a suspending model never takes the chrome down with it.
 */
export function PackViewer() {
  const { model: Model, stopped } = usePackViewer();

  const modelRef = useRef<Group>(null);

  useFrame((_, delta) => {
    if (modelRef.current?.rotation && !stopped.current) {
      modelRef.current.rotation.y -= delta * 0.2;
    }
  });

  return (
    <>
      <ShowcaseStage modelKey={Model?.key}>
        {Model && (
          <group ref={modelRef}>
            <Model.Component />
          </group>
        )}
      </ShowcaseStage>
      <StudioEnvironment />
      <OrbitControls makeDefault />
      {/* three tone-mapped the background up to r151 and showed #f5efe6 as this
          colour. Since r152 the background skips tone mapping, so name the
          colour visitors saw. */}
      <color attach="background" args={["#e9dcca"]} />
    </>
  );
}
