import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json';
import type {Scene} from '../types';
import {useReveal} from '../anim';
import {theme} from '../theme';
const land = feature(atlas as any, (atlas as any).objects.countries) as any;
// Real map (Natural Earth data) framed around the scene's places.
export const RouteMap = ({scene, land: fill}: {scene: Scene; land?: string}) => {
  const reveal = useReveal(scene);
  const pts = scene.items.map((i) => [i.lon!, i.lat!] as [number, number]);
  const mid = (k: 0 | 1) => (Math.min(...pts.map((p) => p[k])) + Math.max(...pts.map((p) => p[k]))) / 2;
  const span = Math.max(20, ...pts.flatMap((p) => [Math.abs(p[0] - mid(0)), Math.abs(p[1] - mid(1)) * 2]));
  const projection = geoMercator().center([mid(0), mid(1)]).scale(Math.max(150, 30000 / span)).translate([960, 560]);
  const path = geoPath(projection);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', background: '#0B3954'}}>
      <path d={path(land) ?? ''} fill={fill} stroke={theme.white} strokeWidth={1} />
      {pts.slice(1).map((p, i) => (
        <path key={i} d={path({type: 'LineString', coordinates: [pts[i], p]}) ?? ''} fill="none" stroke={theme.blue} strokeWidth={10}
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - reveal(i + 1)} />
      ))}
      {pts.map((p, i) => {
        const [x, y] = projection(p)!;
        return (
          <g key={i} opacity={reveal(i)}>
            <circle cx={x} cy={y} r={18} fill={theme.red} />
            <text x={x} y={y - 32} textAnchor="middle" fontSize={40} fontWeight={700} fill={theme.white} stroke={theme.navy} strokeWidth={8} paintOrder="stroke">{scene.items[i].label}</text>
          </g>
        );
      })}
    </svg>
  );
};
