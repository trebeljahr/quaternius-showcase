import { KeyboardControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

export default function Scene({ children, ...props }) {
  return (
    <KeyboardControls
      map={[
        { name: "forward", keys: ["ArrowUp", "w", "W"] },
        { name: "backward", keys: ["ArrowDown", "s", "S"] },
        { name: "left", keys: ["ArrowLeft", "a", "A"] },
        { name: "right", keys: ["ArrowRight", "d", "D"] },
        { name: "jump", keys: ["Space"] },
        { name: "descend", keys: ["c", "C", "Shift"] },
        { name: "attack", keys: ["F", "f"] },
      ]}
    >
      <Canvas {...props}>
        {/* Physically based light units since three r155: π times the old
            intensity, without falloff, gives the old brightness. */}
        <ambientLight intensity={Math.PI} />
        <pointLight position={[10, 10, 10]} intensity={Math.PI} decay={0} />
        {children}
      </Canvas>
    </KeyboardControls>
  );
}
