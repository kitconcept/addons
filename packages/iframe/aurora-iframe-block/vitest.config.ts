import addonConfig from '../../../aurora/vitest.addon';

const config = addonConfig();

export default {
  ...config,
  test: { ...config.test, setupFiles: './setupTesting.ts' },
};
