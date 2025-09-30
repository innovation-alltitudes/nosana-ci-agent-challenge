import { Mastra } from '@mastra/core';
import { furBabyRehomeAgent } from './agents/furbaby-rehome/furbaby-agent';

export const mastra = new Mastra({
  agents: {
    furbaby: furBabyRehomeAgent,
  },
  server: {
    port: 8080,
    timeout: 10000,
  },
});
