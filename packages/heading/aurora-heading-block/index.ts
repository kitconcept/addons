import type { ConfigType } from '@plone/registry';

/**
 * Plone Aurora has headings of its own, so this registers no block. The
 * migration in `config/server.ts` turns the heading blocks of Volto into them.
 */
export default function install(config: ConfigType) {
  return config;
}
