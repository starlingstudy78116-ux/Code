import {Composition} from 'remotion';
import {Lesson} from './Lesson';
import type {Timeline} from './types';
const empty: Timeline = {audio: null, music: null, total: 30, scenes: [], captions: []};
export const Root = () => (
  <Composition id="Lesson" component={Lesson} width={1920} height={1080} fps={30} durationInFrames={30} defaultProps={empty}
    calculateMetadata={({props}) => ({durationInFrames: props.total})} />
);
