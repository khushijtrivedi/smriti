import { Agent } from '@mastra/core/agent';
import { PATTERN_FIX_PROMPT } from '../prompts/pattern-fix.js';

export const patternFixAgent = new Agent({
  id: 'pattern-fix',
  name: 'Pattern fix',
  instructions: PATTERN_FIX_PROMPT,
  model: 'google/gemini-3.5-flash-lite',
});