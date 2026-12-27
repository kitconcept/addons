import { globSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import voltoVitestConfig from './core/packages/volto/vitest.config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const voltoDir = path.join(here, 'core/packages/volto');

// The cores are tested from their source, so the tests need no build of them.
const packagesDir = path.join(here, '../packages');
const coreAliases = Object.fromEntries(
  globSync('*/*-core', { cwd: packagesDir }).map((folder) => [
    `@kitconcept/${path.basename(folder)}`,
    path.join(packagesDir, folder, 'src/index.ts'),
  ]),
);

// Volto's webpack also looks up bare imports in Volto's own node_modules.
// pnpm does not expose them to the add-ons, so fall back to resolving them
// from Volto, as webpack does.
const resolveFromVolto = {
  name: 'resolve-from-volto',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (
      !importer ||
      source.startsWith('.') ||
      source.startsWith('\0') ||
      path.isAbsolute(source) ||
      importer.startsWith(voltoDir)
    ) {
      return null;
    }
    const opts = { ...options, skipSelf: true };
    return (
      (await this.resolve(source, importer, opts)) ??
      this.resolve(source, path.join(voltoDir, 'package.json'), opts)
    );
  },
};

/** The Vitest configuration of every Volto add-on in `packages/`. */
export default function addonConfig() {
  const server = { fs: { allow: [path.join(here, '..')] } };
  const project = voltoVitestConfig.test.projects[0];
  return {
    server,
    plugins: [resolveFromVolto, ...project.plugins],
    resolve: {
      alias: { ...project.resolve.alias, ...coreAliases },
      dedupe: ['react', 'react-dom', 'react-intl'],
    },
    test: { ...project.test, name: undefined, root: undefined },
  };
}
