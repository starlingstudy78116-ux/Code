import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
export const Question = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  return (
    <div style={{position: 'absolute', left: 160, right: 160, top: 220}}>
      {scene.items.map((it, i) => (
        <div key={i} style={{opacity: reveal(i), transform: `translateY(${(1 - reveal(i)) * 30}px)`, marginBottom: 24, fontWeight: 700,
          ...(i === 0 ? {fontSize: 60, color: theme.navy, background: theme.white, borderRadius: 24, padding: '24px 40px'} : {fontSize: 46, paddingLeft: 40})}}>
          {i > 0 && <span style={{color: theme.orange}}>● </span>}<Label item={it} />
        </div>
      ))}
    </div>
  );
};
