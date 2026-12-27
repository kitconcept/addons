import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { PloneAuroraVitePlugin } from '@plone/aurora/vite';
import { coreDependencies } from './cores';

export default defineConfig({
  // `PloneAuroraVitePlugin()` goes before `reactRouter()`.
  plugins: [PloneAuroraVitePlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // A core in `../packages/*/*-core` is shared with the Volto app in `../volto`,
    // and its `node_modules` holds the React of the last app installed.
    // Always use the React of this app.
    dedupe: ['react', 'react-dom'],
  },
  ssr: { noExternal: coreDependencies },
  server: {
    port: 3100,
  },
});
