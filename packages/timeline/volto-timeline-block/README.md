# Volto Timeline Block (@kitconcept/volto-timeline-block)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-timeline-block)](https://www.npmjs.com/package/@kitconcept/volto-timeline-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

This add-on provides a block that shows events along a vertical line, and a template that shows a listing in the same way.

![Timeline block](https://raw.githubusercontent.com/kitconcept/volto-timeline-block/2a1eb191003388fa4f00bb6d95592f13b55992d0/packages/volto-timeline-block/assets/Screenshot%202025-12-11%20at%208.33.05%E2%80%AFPM.png)

> [!WARNING]
> This add-on is meant to be used with [volto-light-theme](https://github.com/kitconcept/volto-light-theme), which loads its styles and defines the background colors. With plain Volto, the block works, but without styles and background colors.

## Features

### Timeline block

- Shows its items alternately to the left and to the right of the line, each with a title and a description.
- Editors add, sort and remove the items in the sidebar.
- The background color is one of the themes of the site.

### Timeline template of the listing block

- Shows the results of a listing as a timeline, with the title and the description of each one.
- Works with all content types and criteria of the listing block.

The add-on sets the `schemaEnhancer` of the listing block, and replaces one that was set before. To use your own, set it after this add-on.

## Installation

Add `@kitconcept/volto-timeline-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-timeline-block": "*"
}
```

Add `@kitconcept/volto-timeline-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-timeline-block'];
```

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.
