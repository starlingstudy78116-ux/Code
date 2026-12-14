import {Img, staticFile} from 'remotion';
import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
// Framed portrait or photo card with labels beside it.
export const Picture = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  const labels = scene.items.length > 0;
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 200, width: labels ? 920 : 1640, height: 700, padding: 20, background: theme.white, rotate: '-1deg'}}>
        <Img src={staticFile(scene.image!)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <div style={{position: 'absolute', left: 1120, right: 100, top: 240}}>
        {scene.items.map((it, i) => (
          <div key={i} style={{fontSize: 42, fontWeight: 700, marginBottom: 32, opacity: reveal(i)}}><Label item={it} /></div>
        ))}
      </div>
    </>
  );
};
