import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: 'src/index.ts',
  // One file per source file, so that a project can shadow each of them.
  unbundle: true,
  format: ['esm', 'cjs'],
  fixedExtension: false,
  platform: 'neutral',
  dts: true,
  sourcemap: true,
  target: 'es2020',
  copy: ['src/styles.css'],
});
