import type { OpenNextConfig } from '@opennextjs/cloudflare';

const config = {
  default: {
    override: {
      wrapper: 'cloudflare-node',
    },
  },
} satisfies OpenNextConfig;

export default config;
