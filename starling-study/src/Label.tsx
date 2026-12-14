import {colors} from './theme';
import type {Item} from './types';
// Shows a label with its keyword in yellow.
export const Label = ({item}: {item: Item}) => {
  const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return <>{item.label.split(' ').map((w, i) => (
    <span key={i} style={{color: item.highlight && clean(w) === clean(item.highlight) ? colors.yellow : undefined}}>{w} </span>
  ))}</>;
};
