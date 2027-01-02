# Logos block for Volto (@kitconcept/volto-logos-block)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-logos-block)](https://www.npmjs.com/package/@kitconcept/volto-logos-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

This add-on lets editors add a row of up to 6 logos to a page, each with an optional link. It looks like the logos in the footer of [Volto Light Theme](https://github.com/kitconcept/volto-light-theme).

> [!WARNING]
> This add-on needs `@kitconcept/volto-light-theme`.
> It could be used without it, but you would have to provide your own view component of the block and the styles of the logos container.

## Features

- **Flexible display**: editors add logos, and the block arranges them in the available space.
- **Responsive layout**: the number of logos per row adapts to the size of the screen.
- **Two sizes and two widths**: small or large logos, in the default or the layout width.

## Installation

Add `@kitconcept/volto-logos-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-logos-block": "*"
}
```

Add `@kitconcept/volto-logos-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-logos-block'];
```

## Usage

1. Add the logos to your site as images.
2. Add the Logos block to a page.
3. In the sidebar, add an item for each logo, and choose its image, its alternative text and its link.

## Compatibility

| volto-logos-block | Volto | Volto Light Theme |
| --- | --- | --- |
| 2.x.x | 17, 18 | Not required |
| 3.x.x | 18 | 6.x.x |
| 4.x.x and later | 19 | 8.x.x |

`@blocks-schema` support, which publishes the schema and documentation of the block from the Volto server, requires Volto 19.6 or later. The add-on keeps working on older Volto 19 without it.

### Upgrade to 3.x.x

The data that the block stores changed: versions up to 2.x.x used blocks inside the block (`blocks` and `blocks_layout`), and 3.x.x uses a list (`logos`). There is no migration. Remove the block and add it again, or provide your own migration.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-slider-block/raw/main/dlr.svg" width="230px" />

The development of this plugin has been kindly sponsored by the [German Aerospace Center (DLR)](https://dlr.de).
