<picture>
  <source align="right" width="200" media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img align="right" width="200" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

# Volto Button Block

[![BlockModelv3 Ready](https://github.com/kitconcept/volto-light-theme/blob/main/BMv3-ready.svg)](https://github.com/kitconcept/volto-light-theme/blob/91039fcab0f7709fd28ea8b8a8f9e7c86291a8dd/BLOCK-MODEL-V3.md)
[![NPM](https://img.shields.io/npm/v/@kitconcept/volto-button-block.svg)](https://www.npmjs.com/package/@kitconcept/volto-button-block)

The Volto Button Block allows editors to add a configurable button to a Volto page.

## Screenshot

![Button-Block](https://github.com/kitconcept/volto-button-block/raw/main/screenshot.png)

## Screencast

![Button-Block](https://github.com/kitconcept/volto-button-block/raw/main/screencast.gif)

## Upgrade Guide

### Support for Block Model v3

A new block model it's being developed by the community.
This block model will change some internal structures in the Volto Block Engine.
The new Block Model v3 will be implemented and supported initially by `@kitconcept/volto-light-theme` in its next major release.
Later on, when it's a reality and it's polished and tested, it might be ported to Volto core.
Read more about the [Block Model v3](https://github.com/kitconcept/volto-light-theme/blob/91039fcab0f7709fd28ea8b8a8f9e7c86291a8dd/BLOCK-MODEL-V3.md).
This add-on is compatible with the Block Model v3 from 3.x series on, via an opt-in flag (`blockModel`).
The flag will be opt-in during the 3.x series of this package.
After 4.x is released, the Block Model v3 will be the default for this add-on and the flag will be removed (no opt-out configuration option will exist).

Example of the usage of the flag:

```js
config.blocks.blocksConfig.__button.blockModel = 3;
```

### SemanticUI support

The 3.x series will be the last one to support a SemanticUI button.
The 4.x version will support `@plone/components` `Button` component only.

## Installation

Add `@kitconcept/volto-button-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-button-block": "*"
}
```

Add `@kitconcept/volto-button-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-button-block'];
```

### Block documentation and schema

The `@blocks-schema` support, which publishes the block schema and documentation of the Button block from the Volto server, requires Volto 19.6 or later. The add-on keeps working on older Volto 19 without it.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-slider-block/raw/main/dlr.svg" width="230px" />

<img alt="Forschungszentrum Jülich" src="https://github.com/kitconcept/volto-slider-block/raw/main/fz-juelich.svg" width="200px" />

The development of this plugin has been kindly sponsored by [Forschungszentrum Jülich](https://fz-juelich.de) and the [German Aerospace Center (DLR)](https://dlr.de).
