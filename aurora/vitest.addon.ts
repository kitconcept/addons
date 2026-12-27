import { coreDependencies, coreSources } from './cores';

/** The Vitest configuration of every Aurora add-on in `packages/`. */
export default function addonConfig() {
  return {
    // The cores are tested from their source, so the tests need no build of
    // them.
    resolve: { dedupe: ['react', 'react-dom'], alias: coreSources },
    test: {
      globals: true,
      environment: 'jsdom',
      exclude: ['**/node_modules/**'],
      server: { deps: { inline: coreDependencies } },
    },
  };
}
