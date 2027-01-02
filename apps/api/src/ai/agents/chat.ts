import { Agent } from '@mastra/core/agent';
import { CHAT_PROMPT } from '../prompts/chat.js';
import { importPatternTool } from '../tools/import-pattern.js';
import { fixPatternTool } from '../tools/fix-pattern.js';
import { changePatternTool } from '../tools/change-pattern.js';

export const chatAgent = new Agent({
    id: 'chat',
    name: 'Smriti helper',
    instructions: CHAT_PROMPT,
    model: 'google/gemini-3.5-flash-lite',
    tools: { importPattern: importPatternTool, fixPattern: fixPatternTool, changePattern: changePatternTool },
});