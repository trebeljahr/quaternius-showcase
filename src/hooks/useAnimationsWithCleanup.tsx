import { useFrame } from "@react-three/fiber";
import * as React from "react";
import { type AnimationAction, type AnimationClip, AnimationMixer, Object3D } from "three";

type Api<T extends AnimationClip> = {
  ref: React.MutableRefObject<Object3D | undefined | null>;
  clips: AnimationClip[];
  mixer: AnimationMixer;
  names: T["name"][];
  actions: { [key in T["name"]]: AnimationAction | null };
};

export function useAnimationsWithCleanup<T extends AnimationClip>(
  clips: T[],
  root?: React.MutableRefObject<Object3D | undefined | null> | Object3D,
): Api<T> {
  const ref = React.useRef<Object3D>(null);
  const [actualRef] = React.useState(() =>
    root ? (root instanceof Object3D ? { current: root } : root) : ref,
  );
  const [mixer] = React.useState(() => new AnimationMixer(undefined as unknown as Object3D));
  const lazyActions = React.useRef({});
  const [api] = React.useState<Api<T>>(() => {
    const actions = {} as { [key in T["name"]]: AnimationAction | null };
    clips.forEach((clip) =>
      Object.defineProperty(actions, clip.name, {
        enumerable: true,
        get() {
          if (actualRef.current) {
            return (
              lazyActions.current[clip.name] ||
              (lazyActions.current[clip.name] = mixer.clipAction(clip, actualRef.current))
            );
          }
        },
      }),
    );
    return { ref: actualRef, clips, actions, names: clips.map((c) => c.name), mixer };
  });

  useFrame((_, delta) => mixer.update(delta));

  React.useEffect(() => {
    const currentRoot = actualRef.current;
    return () => {
      // Clean up only when clips change, wipe out lazy actions and uncache clips
      Object.values(api.actions).forEach((action: AnimationAction) => {
        if (currentRoot) {
          mixer.uncacheAction(action as unknown as AnimationClip, currentRoot);
        }
      });
      lazyActions.current = {};
    };
  }, [mixer.uncacheAction, api.actions, actualRef.current]);

  React.useEffect(() => {
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  return api;
}
