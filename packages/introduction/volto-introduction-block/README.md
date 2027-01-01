# Volto Introduction Block (@kitconcept/volto-introduction-block)

A standalone (detached slate) block that provides a text block meant to be used as introduction to a content page.

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-introduction-block)](https://www.npmjs.com/package/@kitconcept/volto-introduction-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

## Screenshot

<img alt="Volto Introduction Block" src="https://github.com/user-attachments/assets/5be1a11a-afe1-44c9-9882-3510c4d3bfdf">

## Screencast

https://github.com/user-attachments/assets/0705000b-6fcb-47f1-8862-c6197a048b83

## Features

- **Introduction block** — Registers a standalone (detached Slate) `introduction` block that provides a styled text block meant to be used as an introduction to a content page.
- **Inline editing** — Text is editable inline using the Slate rich-text editor, just like Volto's standard text block.
- **Detached block** — Renders outside the normal block flow, making it suitable for page introductions without affecting the surrounding layout.

## Installation

Add `@kitconcept/volto-introduction-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-introduction-block": "*"
}
```

Add `@kitconcept/volto-introduction-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-introduction-block'];
```

### `@blocks-schema` support

The block schema and the block documentation are published by the `@blocks-schema` endpoint of the Volto server, which is available with Volto 19.6 or later.
With Volto 19.6 or later, the endpoint describes the Introduction block.
The add-on keeps working on older Volto 19 releases, without this endpoint.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

<img alt="Deutsches Zentrum für Luft- und Raumfahrt" src="https://github.com/kitconcept/volto-introduction-block/raw/main/dlr.svg" width="230px" />

The development of this plugin has been kindly sponsored by the [German Aerospace Center (DLR)](https://dlr.de).
