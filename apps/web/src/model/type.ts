import type { Matrix4 } from 'three';
import type { Color } from '@smriti/parser';

export interface PlacedStitch {
  round: number;
  instr: number;
  matrix: Matrix4;
  color?: Color; // yarn colour, A to F
}