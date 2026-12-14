import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
import {Label} from '../Label';
export const Diagram = ({scene}: {scene: Scene}) => {
  const reveal = useReveal(scene);
  const n = scene.items.length;
  const cycle = scene.layout === 'cycle' && n > 2;
  const pos = scene.items.map((_, i) => cycle
    ? {x: 960 + 560 * Math.sin((2 * Math.PI * i) / n), y: 550 - 270 * Math.cos((2 * Math.PI * i) / n)}
    : {x: n < 2 ? 960 : 270 + (1380 * i) / (n - 1), y: 540});
  const w = cycle ? 420 : Math.min(420, 1380 / Math.max(1, n - 1) - 30);
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {pos.map((a, i) => {
          if (!cycle && i === n - 1) return null;
          const j = (i + 1) % n, b = pos[j], t = reveal(j || n - 1);
          return <line key={i} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * t} y2={a.y + (b.y - a.y) * t} stroke={theme.sky} strokeWidth={12} />;
        })}
      </svg>
      {pos.map((p, i) => (
        <div key={i} style={{position: 'absolute', left: p.x - w / 2, top: p.y - 90, width: w, height: 180, borderRadius: 32, display: 'flex',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 34, fontWeight: 700, color: theme.white,
          background: i % 2 ? theme.green : theme.red, opacity: reveal(i), transform: `scale(${reveal(i)})`}}><Label item={scene.items[i]} /></div>
      ))}
    </>
  );
};
