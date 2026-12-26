export type StitchName = 'sc' | 'hdc' | 'dc' | 'tr' | 'inc' | 'dec' | 'ch' | 'slst' | 'sk';
export type Place = 'magic-ring' | 'each' | 'space' | 'same-space' | null;
export type LoopOnly = 'back' | 'front' | null; // "in blo" / "in flo"

export interface StitchItem {
  kind: 'stitch';
  stitch: StitchName;
  count: number;
  place: Place;
  loop: LoopOnly;
}

export interface RepeatItem {
  kind: 'repeat';
  items: Item[];
  times: number;
  loop: LoopOnly;
}

export type Item = StitchItem | RepeatItem;

export interface Round {
  number: number;
  items: Item[];
  count: number | null;
  line: number;
}

export interface RoundCheck {
  number: number;
  line: number;
  actual: number;
  expected: number | null;
  ok: boolean;
}
export interface Part {
  name: string | null; // null when the pattern has no headings
  make: number; // "(make 5)"
  rounds: Round[];
}