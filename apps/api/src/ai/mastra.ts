import { Mastra } from '@mastra/core';
import { Observability } from '@mastra/observability';
import { LangfuseExporter } from '@mastra/langfuse';
import { patternImportAgent } from './agents/pattern-import.js';
import { chatAgent } from './agents/chat.js';
import { patternImportWorkflow } from './workflows/pattern-import.js';
import { patternFixAgent } from './agents/pattern-fix.js';
import { patternFixWorkflow } from './workflows/pattern-fix.js';
import { patternChangeAgent } from './agents/pattern-change.js';
import { patternChangeWorkflow } from './workflows/pattern-change.js';

export const mastra = new Mastra({
    agents: { patternImportAgent, patternFixAgent, patternChangeAgent, chatAgent },
    workflows: { patternImportWorkflow, patternFixWorkflow, patternChangeWorkflow },
    observability: new Observability({
        configs: {
            langfuse: {
                serviceName: 'smriti-api',
                exporters: [
                    new LangfuseExporter({
                        publicKey: process.env.LANGFUSE_PUBLIC_KEY,
                        secretKey: process.env.LANGFUSE_SECRET_KEY,
                        baseUrl: process.env.LANGFUSE_BASE_URL,
                        environment: process.env.NODE_ENV,
                    }),
                ],
            },
        },
    }),
});