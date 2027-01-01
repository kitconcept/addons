# Volto Banner Block (@kitconcept/volto-banner-block)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

[![NPM](https://img.shields.io/npm/v/@kitconcept/volto-banner-block.svg)](https://www.npmjs.com/package/@kitconcept/volto-banner-block)

The Volto Banner Block allows editors to add a banner with text to a Volto page.

**This add-on is [volto-light-theme](https://github.com/kitconcept/volto-light-theme) compatible.**

## Screenshot

<img alt="Volto Banner Block" src="https://github.com/user-attachments/assets/dd25c7ac-8231-4ad8-ab7f-53335e9d35ff">

## Screencast

https://github.com/user-attachments/assets/a0b86561-830f-43ca-b47f-88d256894d1d

## Features

- **Banner block** — Registers a `banner` block that allows editors to add a banner with prominent text to a Volto page.
- **volto-light-theme compatible** — Designed to work seamlessly with `@kitconcept/volto-light-theme`.

## Installation

Add `@kitconcept/volto-banner-block` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-banner-block": "*"
}
```

Add `@kitconcept/volto-banner-block` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-banner-block'];
```

## Block configuration

This block does not have any configuration options.

The `@blocks-schema` support of the Volto server, which publishes the schema and documentation of the block, needs Volto 19.6 or later.
The add-on keeps working on earlier Volto 19 releases, which simply do not publish the block through that endpoint.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits and Acknowledgements 🙏

<img alt="Deutsches Zentrum für Luft- und Raumfahrt (DLR)" width="200px" src="https://www.dlr.de/static/media/Logo-de.697a8e1f.svg" style="background-color:white">

The development of this plugin has been kindly sponsored by [German Aerospace Center (DLR)](https://dlr.de/de).
