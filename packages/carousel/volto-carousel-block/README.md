# Volto Carousel Block (@kitconcept/volto-carousel-block)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-carousel-block)](https://www.npmjs.com/package/@kitconcept/volto-carousel-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

> [!WARNING]
> This add-on is meant to be used with [volto-light-theme](https://github.com/kitconcept/volto-light-theme). With plain Volto, you have to write your own styles for it. Use `src/theme/_main.scss` as a reference: it needs variables and mixins of the theme.

## Compatibility

The add-on needs Volto 19 and volto-light-theme 8.

`@blocks-schema` support (the block schema and documentation that the Volto server publishes) requires Volto 19.6 or later. The add-on keeps working on older Volto 19 without it.

## Features

The `@kitconcept/volto-carousel-block` allows editors to add a carousel to a Volto page.

### Looping Behavior (`allowLoop` Setting)
The `allowLoop` setting controls whether looping can be enabled for individual blocks across the site.

- **When `allowLoop` is set to `true`**:
Each block will display a checkbox that allows you to enable or disable looping for that specific block individually.

- **When `allowLoop` is set to false (or omitted)**:
Looping is completely disabled across the entire site. No loop checkboxes will be shown, and blocks cannot be looped.

Make sure to set `allowLoop` to `true` if you want to allow users to toggle looping behavior for specific blocks like this:

```js
config.blocks.blocksConfig.carousel = {
  ...config.blocks.blocksConfig.carousel,
  allowLoop: true,
};
```

## Installation

Add `@kitconcept/volto-carousel-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-carousel-block": "*"
}
```

Add `@kitconcept/volto-carousel-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-carousel-block'];
```

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.
