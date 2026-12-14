import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
export const Chart = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  const max = Math.max(1, ...scene.items.map((i) => i.value ?? 0));
  return (
    <div style={{position: 'absolute', left: 200, right: 200, top: 220, height: 700, display: 'flex', alignItems: 'flex-end', gap: 48}}>
      {scene.items.map((it, i) => (
        <div key={i} style={{flex: 1, textAlign: 'center', fontSize: 36, fontWeight: 700, opacity: reveal(i)}}>
          <div>{it.value}</div>
          <div style={{height: (500 * (it.value ?? 0) / max) * reveal(i), background: theme.yellow, borderRadius: 12}} />
          <div style={{height: 100}}>{it.label}</div>
        </div>
      ))}
    </div>
  );
};
