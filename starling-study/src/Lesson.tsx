import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Timeline} from './types';
import {theme, themes} from './theme';
import {Question} from './scenes/Question';
import {Compare} from './scenes/Compare';
import {SceneFrame} from './SceneFrame';
import {Title} from './scenes/Title';
import {Diagram} from './scenes/Diagram';
import {RouteMap} from './scenes/RouteMap';
import {Timeline as Events} from './scenes/Timeline';
import {Chart} from './scenes/Chart';
import {Picture} from './scenes/Picture';

const templates: Record<string, typeof Title> = {typography: Title, diagram: Diagram, map: RouteMap, timeline: Events, chart: Chart, image: Picture, compare: Compare, question: Question};

const Captions = ({lines}: {lines: Timeline['captions']}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const line = lines.find((l, i) => t >= l[0].start && t < Math.min(lines[i + 1]?.[0].start ?? Infinity, l[l.length - 1].end + 0.6));
  return line ? (
    <div style={{position: 'absolute', bottom: 50, left: 120, right: 120, textAlign: 'center', fontFamily: theme.font, fontSize: 44, fontWeight: 700}}>
      <span style={{background: theme.white, borderRadius: 16, padding: '8px 24px'}}>
        {line.map((w, i) => <span key={i} style={{color: t >= w.start ? theme.blue : theme.navy}}>{w.word} </span>)}
      </span>
    </div>
  ) : null;
};

export const Lesson = ({audio, music, scenes, captions, theme: chosen}: Timeline) => {
  const look = chosen === 'history' ? 'history' : 'teal';
  return (
  <AbsoluteFill style={{background: themes[look].background}}>
    {audio && <Audio src={staticFile(audio)} />}
    {music && <Audio src={staticFile(music)} volume={0.08} loop />}
    {scenes.map((s, i) => {
      const Template = s.type === 'image' && !s.image ? Title : templates[s.type] ?? Title;
      return (
        <Sequence key={s.from} from={s.from} durationInFrames={s.duration}>
          {i > 0 && <Audio src={staticFile('shared/whoosh.wav')} volume={0.2} />}
          <SceneFrame scene={s} look={look} number={i + 1}>
            {s.type === 'map' ? <RouteMap scene={s} land={themes[look].land} /> : <Template scene={s} />}
          </SceneFrame>
        </Sequence>
      );
    })}
    <Captions lines={captions} />
  </AbsoluteFill>
  );
};
