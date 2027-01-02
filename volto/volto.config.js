// Every Volto add-on of this repository, from the dependencies of the app, and
// Volto Light Theme, the baseline they build on. It comes last, as in the
// distributions, because it changes the settings of some add-ons.
const { dependencies } = require('./package.json');

const theme = '@kitconcept/volto-light-theme';
const addons = Object.keys(dependencies).filter(
  (name) =>
    name.startsWith('@kitconcept/volto-') &&
    dependencies[name].startsWith('workspace:'),
);
addons.push(theme);

module.exports = {
  addons,
  theme,
};
