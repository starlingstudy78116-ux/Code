import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
export const Title = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  return (
    <div style={{position: 'absolute', left: 160, right: 160, top: 250}}>
      {scene.items.map((it, i) => (
        <div key={i} style={{fontSize: 64, fontWeight: 700, lineHeight: 1.25, marginBottom: 28, borderLeft: `12px solid ${theme.blue}`,
          paddingLeft: 32, opacity: reveal(i), transform: `translateY(${(1 - reveal(i)) * 40}px)`}}><Label item={it} /></div>
      ))}
    </div>
  );
};
