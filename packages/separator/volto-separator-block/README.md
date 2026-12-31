# volto-separator-block (@kitconcept/volto-separator-block)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-separator-block)](https://www.npmjs.com/package/@kitconcept/volto-separator-block)

The Volto Separator Block allows editors to add a visual separator between blocks to a Volto page.

## Screenshot

![Separator-Block](https://github.com/kitconcept/volto-separator-block/raw/main/screenshot.png)

## Screencast

![Separator-Block](https://github.com/kitconcept/volto-separator-block/raw/main/screencast.gif)

## Block Alignment Enhancer

This block features by default a block `schemaEnhancer` that provides an alignment option for the separator. This can be disabled by overwriting with your own `schemaEnhancer`

```js
  config.blocks.blocksConfig.separator = {
    ...config.blocks.blocksConfig.separator,
    schemaEnhancer: mySeparatorSchemaEnhancer,
  }
```
or setting it to `null` or `undefined`:

```js
  config.blocks.blocksConfig.separator = {
    ...config.blocks.blocksConfig.separator,
    schemaEnhancer: null,
  }
```

Also, if you want to keep the default alignment but still add your own `schemaEnhancer` you can compose it along with your own:

```js
import { composeSchema } from '@plone/volto/helpers';
import { SeparatorStyleEnhancer } from '@kitconcept/volto-separator-block/components/schema';

    config.blocks.blocksConfig.separator = {
      ...config.blocks.blocksConfig.separator,
      schemaEnhancer: composeSchema(mySeparatorSchemaEnhancer, SeparatorStyleEnhancer),
    }
```

## Installation

Add `@kitconcept/volto-separator-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-separator-block": "*"
}
```

Add `@kitconcept/volto-separator-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-separator-block'];
```

The block schema and documentation published by the `@blocks-schema` endpoint of the Volto server need Volto 19.6 or later. The add-on keeps working on older Volto 19 releases without them.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-slider-block/raw/main/dlr.svg" width="230px" />

<img alt="Forschungszentrum Jülich" src="https://github.com/kitconcept/volto-slider-block/raw/main/fz-juelich.svg" width="200px" />

The development of this plugin has been kindly sponsored by [Forschungszentrum Jülich](https://fz-juelich.de) and the [German Aerospace Center (DLR)](https://dlr.de).
