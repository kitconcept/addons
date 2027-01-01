# Volto Highlight Block (@kitconcept/volto-highlight-block)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-highlight-block)](https://www.npmjs.com/package/@kitconcept/volto-highlight-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

This add-on provides a block that features a big image picked from the images on the site on top and a kicker, title, and description editable inline.
It allows also to set colors on the background of the text area. It features seven customizable colors by default. See the block in action: [www.dlr.de](https://www.dlr.de/de/das-dlr).

> [!WARNING]
> This add-on is meant to be used with [volto-light-theme](https://github.com/kitconcept/volto-light-theme), which applies the chosen color. With plain Volto, the block works, but the color doesn't show.

## Compatibility

| volto-highlight-block version | Volto version | VLT version |
| --- | --- | --- |
| 3.x.x | >= Volto 17.0.0 | |
| 4.x.x | >= Volto 17.18.0 or >= Volto 18.0.0-alpha.36 | |
| 5.x.x and later | >= Volto 19.0.0 | >= VLT 8.x |

## Customizable colors

The Highlight block lets you set a background color on the description (text) area, and ships with seven color palettes by default.

Each palette is an object with an internal `name`, a `label`, and a `style` object that sets two CSS custom properties: `--descriptionColor` (the background) and `--descriptionColor-foreground` (the text/foreground color). These are applied to the description area when the palette is selected.

```js
const HIGHLIGHT_COLORS = [
  {
    name: 'highlight-custom-color-1',
    label: 'Grey',
    style: {
      '--descriptionColor': '#ECEBEB',
      '--descriptionColor-foreground': '#000',
    },
  },
  {
    name: 'highlight-custom-color-2',
    label: 'Teal',
    style: {
      '--descriptionColor': '#306F7E',
      '--descriptionColor-foreground': '#fff',
    },
  },
  // ...
];
```

Override or add your own palettes via the block's config:

```js
config.blocks.blocksConfig.highlight.descriptionColors = HIGHLIGHT_COLORS;
```

## Upgrading from 4.x to 5.x

Version 5 changes how the description colors are defined and rendered. The selected color is still stored as the palette `name` (e.g. `highlight-custom-color-1`), so **existing content keeps its selection**, but if you customized the colors or the styling, note the following:

- **Palettes now carry their own `style`.** Each entry in `descriptionColors` must include a `style` object setting `--descriptionColor` (background) and `--descriptionColor-foreground` (text). The previous `{ name, label }` shape is no longer enough.
- **The `--highlight-custom-color-N` / `--highlight-custom-text-color-N` CSS custom properties are gone.** They are no longer read; remove any CSS that set them and move those values into each palette's `style` instead.
- **The volto-light-theme color fallback was removed.** Colors now come solely from the palette `style`.
- **The default palette changed** (e.g. the first color is now `Grey` instead of `Medium Blue`), so default content will render with different colors.

Version 5 also requires Volto 19 or later and adds an inline-editable **kicker** field above the title.

`@blocks-schema` support (the block schema and documentation that the Volto server publishes) is only available with Volto 19.6 or later. The add-on keeps working on earlier Volto 19 releases, without it.

## Screenshots

![Highlight block](https://github.com/kitconcept/volto-highlight-block/raw/main/screenshot.jpg)

![Highlight block - edit mode](https://github.com/kitconcept/volto-highlight-block/raw/main/screenshot-edit.jpg)

## Installation

Add `@kitconcept/volto-highlight-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-highlight-block": "*"
}
```

Add `@kitconcept/volto-highlight-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-highlight-block'];
```

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-slider-block/raw/main/dlr.svg" width="230px" />

The development of this plugin has been kindly sponsored by the [German Aerospace Center (DLR)](https://dlr.de).
