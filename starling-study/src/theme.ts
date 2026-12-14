import {loadFont} from '@remotion/google-fonts/Poppins';
const {fontFamily} = loadFont('normal', {weights: ['500', '700'], subsets: ['latin', 'devanagari']});
export const colors = {text: '#FFFFFF', red: '#D7263D', yellow: '#FFD23F', green: '#2E9E5B', orange: '#F28C28', font: fontFamily};
export const themes = {
  teal: {background: 'radial-gradient(circle at 70% 20%, #12506B, #08263F)', panel: '#0E3A55', banner: '#D7263D', land: '#2E9E5B'},
  history: {background: 'repeating-radial-gradient(circle at 20% 30%, #ffffff08 0 2px, transparent 2px 9px), #4A2F1D', panel: '#6B4428', banner: '#B85C1E', land: '#C9A66B'},
};
export const theme = {...colors, navy: '#08263F', blue: '#F28C28', sky: '#7FB7C9', white: '#FFFFFF'};
