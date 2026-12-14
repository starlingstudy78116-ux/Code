import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Scene} from './types';
// 0 → 1 progress for item i, starting when its word is spoken.
export const useReveal = (scene: Scene) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (i: number) => spring({frame: frame - (scene.items[i]?.at ?? 0), fps, config: {damping: 200}});
};
