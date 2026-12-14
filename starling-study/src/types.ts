export type Item = {label: string; at: number; highlight?: string; side?: number; value?: number; lat?: number; lon?: number};
export type Scene = {type: string; title: string; from: number; duration: number; motion?: string; layout?: string; image?: string; items: Item[]; sides?: string[]};
export type Word = {word: string; start: number; end: number};
export type Timeline = {theme?: string; audio: string | null; music: string | null; total: number; scenes: Scene[]; captions: Word[][]};
