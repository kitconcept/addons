import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packagesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../packages',
);

// The packages that the blocks share with the Volto app in `../volto`. Their
// `node_modules` hold the React of the last app installed.
const cores = globSync('*/*-core', { cwd: packagesDir }).map((folder) => ({
  name: `@kitconcept/${path.basename(folder)}`,
  dir: path.join(packagesDir, folder),
}));

/** The source of each core, by package name. */
export const coreSources = Object.fromEntries(
  cores.map(({ name, dir }) => [name, path.join(dir, 'src/index.ts')]),
);

/**
 * What the cores depend on, such as a carousel. Vite has to process these:
 * Node.js would load them with the React next to them, which can be Volto's.
 */
export const coreDependencies = [
  ...new Set(
    cores.flatMap(({ dir }) => {
      const manifest = path.join(dir, 'package.json');
      const { dependencies = {} } = JSON.parse(readFileSync(manifest, 'utf8'));
      return Object.keys(dependencies);
    }),
  ),
];
