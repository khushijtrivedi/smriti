import { Mastra } from '@mastra/core';
import { Observability } from '@mastra/observability';
import { LangfuseExporter } from '@mastra/langfuse';
import { patternImportAgent } from './agents/pattern-import.js';
import { patternImportWorkflow } from './workflows/pattern-import.js';

export const mastra = new Mastra({
    agents: { patternImportAgent },
    workflows: { patternImportWorkflow },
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