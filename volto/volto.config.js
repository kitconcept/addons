// Every Volto add-on of this repository, from the dependencies of the app.
const { dependencies } = require('./package.json');

const addons = Object.keys(dependencies).filter(
  (name) =>
    name.startsWith('@kitconcept/volto-') &&
    dependencies[name].startsWith('workspace:'),
);
const theme = '';

module.exports = {
  addons,
  theme,
};
