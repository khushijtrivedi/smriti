import { Agent } from '@mastra/core/agent';
import { PATTERN_IMPORT_PROMPT } from '../prompts/pattern-import.js';

export const patternImportAgent = new Agent({
    id: 'pattern-import',
    name: 'Pattern import',
    instructions: PATTERN_IMPORT_PROMPT,
    model: 'google/gemini-3.5-flash-lite',
});