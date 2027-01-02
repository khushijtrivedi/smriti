import { Agent } from '@mastra/core/agent';
import { PATTERN_CHANGE_PROMPT } from '../prompts/pattern-change.js';

export const patternChangeAgent = new Agent({
  id: 'pattern-change',
  name: 'Pattern change',
  instructions: PATTERN_CHANGE_PROMPT,
  model: 'google/gemini-3.5-flash-lite',
});