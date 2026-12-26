import { Color as ThreeColor } from 'three';
import type { Color } from '@smriti/parser';

// default yarn colours for patterns with colour changes (A is the piece's own colour)
export const PALETTE: Record<Color, ThreeColor> = {
    A: new ThreeColor('#d6a1a5'), // rose
    B: new ThreeColor('#f1e8d8'), // cream
    C: new ThreeColor('#93ad8e'), // sage
    D: new ThreeColor('#d8b25a'), // mustard
    E: new ThreeColor('#7d9cc4'), // denim
    F: new ThreeColor('#4b4646'), // charcoal
};