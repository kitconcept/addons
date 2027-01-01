# Volto Infobox Block (@kitconcept/volto-infobox-block)

An infobox block for Volto: an optional icon, a title, rich text and a call-to-action button.

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-infobox-block)](https://www.npmjs.com/package/@kitconcept/volto-infobox-block)

## Features

The add-on registers an **Infobox** block (`infoboxBlock`) in the `common` block group.
An infobox is a highlighted box with:

- an optional **icon** picked from the site's images (SVG recommended; raster images are rendered at the `teaser` scale),
- a **title**,
- a **rich text** body, edited inline with the Slate editor,
- an optional **call-to-action button** linking to internal content (including anchors) or an external URL,
- an **alignment** option: `center` (default, narrow container width), `left` or `right` (floated next to the following content, stacked on screens up to 768px).

The block data is compatible with the original DLR `infoboxBlock`, so existing content renders without a migration.

### Block data

| Field        | Type                      | Description                                        |
| ------------ | ------------------------- | -------------------------------------------------- |
| `icon`       | object browser item array | Image used as icon                                 |
| `title`      | string                    | Title, rendered as `h2`                            |
| `value`      | Slate value               | Rich text body (`plaintext` is kept in sync)       |
| `buttonText` | string                    | Button label; the button is hidden when empty      |
| `buttonLink` | object browser item array | Button target                                      |
| `align`      | `left`, `right`, `center` | Alignment, defaults to `center`                    |

### Styling

The colors follow the active block theme of [Volto Light Theme](https://github.com/kitconcept/volto-light-theme), with fallbacks when it is not installed.
Override them per project with these CSS custom properties on `.block.infoboxBlock`:

| Property                            | Default                                          |
| ----------------------------------- | ------------------------------------------------ |
| `--infobox-background-color`        | `var(--theme-high-contrast-color, #ecebeb)`      |
| `--infobox-foreground-color`        | `var(--theme-foreground-color, #000)`            |
| `--infobox-button-background-color` | `var(--theme-foreground-color, #000)`            |
| `--infobox-button-foreground-color` | `var(--theme-high-contrast-color, #fff)`         |
| `--infobox-title-font-size`         | `24px`                                           |

```scss
.block.infoboxBlock {
  --infobox-background-color: #e5f0f7;
  --infobox-button-background-color: #00658b;
}
```

## Compatibility

The add-on needs Volto 19. [Volto Light Theme](https://github.com/kitconcept/volto-light-theme) 8 is optional.

It depends on [`@kitconcept/volto-bm3-compat`](https://github.com/kitconcept/addons/tree/main/packages/bm3-compat/volto-bm3-compat), which is installed and loaded automatically.

## Installation

Add `@kitconcept/volto-infobox-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-infobox-block": "*"
}
```

Add `@kitconcept/volto-infobox-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-infobox-block'];
```

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-infobox-block/raw/main/dlr.svg" width="230px" />

The development of this add-on has been kindly sponsored by the [German Aerospace Center (DLR)](https://dlr.de).
