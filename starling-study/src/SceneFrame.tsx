import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {Scene} from './types';
import {colors, themes} from './theme';

export const SceneFrame = ({scene, look, number, children}: {scene: Scene; look: keyof typeof themes; number: number; children: ReactNode}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const p = frame / scene.duration;
  const camera = scene.motion === 'zoom' ? `scale(${1 + 0.05 * p})` : scene.motion === 'pan' ? `translateX(${30 - 60 * p}px)` : 'none';
  return (
    <AbsoluteFill style={{background: themes[look].background, color: colors.text, fontFamily: colors.font, opacity: enter, translate: `${(1 - enter) * 60}px`}}>
      <AbsoluteFill style={{transform: camera}}>{children}</AbsoluteFill>
      <div style={{position: 'absolute', left: 120, top: 50, maxWidth: 1640, display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 700}}>
        <span style={{background: colors.green, borderRadius: 16, padding: '6px 22px'}}>{number}</span>
        <span style={{background: themes[look].banner, borderRadius: 16, padding: '6px 28px'}}>{scene.title}</span>
      </div>
    </AbsoluteFill>
  );
};
