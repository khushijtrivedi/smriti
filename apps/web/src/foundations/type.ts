export type Move =
  | ['hold']
  | ['yo']
  | ['catch']
  | ['insert']
  | ['pullUp']
  | ['through', number]
  | ['throughAll']
  | ['makeRing']
  | ['more', number]
  | ['close']
  | ['insertSame'] // back into the same stitch (increase)
  | ['insertNext'] // into the next stitch too, keeping the loop on (decrease)
  | ['insertBack'] // back loop only
  | ['insertFront'] // front loop only
  | ['skip'];

export type HookPose = 'rest' | 'yo' | 'caught' | 'inserted' | 'insertedCaught' | 'pullingOut' | 'pulled' | 'off';
export type Focus = 'finger' | 'throat' | 'target' | 'loop';
export type Arrow = 'forward' | 'back' | 'down' | 'out';
export type Variant = 'inc' | 'dec' | 'skip' | 'blo' | 'flo';

export interface Lesson {
  slug: string;
  name: string;
  abbr: string;
  summary: string;
  row: boolean;
  ring?: boolean; // worked into a magic ring
  variant?: Variant; // what the scene shows: two stitches in one, two into one, a skipped stitch, a loop
  links: number;
  moves: Move[];
}

export interface LessonStep {
  text: string;
  loops: number;
  wrap: boolean;
  leg: boolean;
  done: boolean;
  chains: number;
  sliding: number;
  ringSts: number; // stitches worked into the magic ring
  closed: boolean; // magic ring pulled closed
  pose: HookPose;
  focus?: Focus;
  arrow?: Arrow;
  built: number;
  built2: number; // links of the second stitch (increase)
  legsUp: number; // loops pulled up so far (decrease)
}