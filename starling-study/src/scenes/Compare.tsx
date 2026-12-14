import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
export const Compare = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 210, height: 700, display: 'flex', gap: 48}}>
      {[0, 1].map((side) => (
        <div key={side} style={{flex: 1, border: `6px solid ${side ? theme.orange : theme.green}`, borderRadius: 28, padding: 32}}>
          <div style={{fontSize: 52, fontWeight: 700, color: theme.yellow, marginBottom: 24}}>{scene.sides?.[side]}</div>
          {scene.items.map((it, i) => (it.side ?? 0) === side && (
            <div key={i} style={{fontSize: 40, marginBottom: 20, opacity: reveal(i)}}><Label item={it} /></div>
          ))}
        </div>
      ))}
    </div>
  );
};
