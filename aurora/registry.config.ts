import { addons } from '@plone/aurora/registry.config';
import { dependencies } from './package.json';

// Every Aurora add-on of this repository, from the dependencies of the app.
addons.push(
  ...Object.keys(dependencies).filter((name) =>
    name.startsWith('@kitconcept/aurora-'),
  ),
);

export { addons };
