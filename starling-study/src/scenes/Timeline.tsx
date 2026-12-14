import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
export const Timeline = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  const n = scene.items.length;
  const step = n > 1 ? 1440 / (n - 1) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: 240, top: 500, height: 12, background: theme.blue,
        width: scene.items.slice(1).reduce((w, _, i) => w + step * reveal(i + 1), 0)}} />
      {scene.items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: (n > 1 ? 240 + i * step : 960) - 135, top: 470, width: 270, textAlign: 'center', opacity: reveal(i)}}>
          <div style={{width: 72, height: 72, borderRadius: 36, background: theme.yellow, margin: '0 auto 40px'}} />
          <div style={{fontSize: 36, fontWeight: 700}}><Label item={it} /></div>
        </div>
      ))}
    </>
  );
};
