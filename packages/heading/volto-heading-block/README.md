<picture>
  <source align="right" width="200" media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img align="right" width="200" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

# Volto Heading Block (@kitconcept/volto-heading-block)

The Volto Heading Block allows editors to add a heading to a Volto page.

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-heading-block)](https://www.npmjs.com/package/@kitconcept/volto-heading-block)

## Features

A heading block for Volto, which allows editors to add a heading to a page.

## Screenshot

![Heading-Block](https://github.com/kitconcept/volto-heading-block/raw/main/screenshot.png)

## Screencast

![Heading-Block](https://github.com/kitconcept/volto-heading-block/raw/main/screencast.gif)

## Installation

Add `@kitconcept/volto-heading-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-heading-block": "*"
}
```

Add `@kitconcept/volto-heading-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-heading-block'];
```

The `@blocks-schema` endpoint of Volto, which publishes the schema and documentation of the block, needs Volto 19.6 or later. The add-on keeps working on earlier Volto 19 releases, without that endpoint.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-slider-block/raw/main/dlr.svg" width="230px" />

<img alt="Forschungszentrum Jülich" src="https://github.com/kitconcept/volto-slider-block/raw/main/fz-juelich.svg" width="200px" />

The development of this plugin has been kindly sponsored by [Forschungszentrum Jülich](https://fz-juelich.de) and the [German Aerospace Center (DLR)](https://dlr.de).
