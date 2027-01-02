# DSGVO Banner for Volto (@kitconcept/volto-dsgvo-banner)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-dsgvo-banner)](https://www.npmjs.com/package/@kitconcept/volto-dsgvo-banner)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

This add-on asks visitors which cookies and services of third parties they accept, and remembers the answer for a month.

## Features

When you visit the website for the first time you will get the following overlay:

![Accept](https://raw.githubusercontent.com/kitconcept/volto-dsgvo-banner/8ff49e0767fcb763a77e621800c37cb0b3a8220f/accept.png)

If you select "Adjust Privacy Settings" you can select which cookies you want to accept:

![Settings](https://raw.githubusercontent.com/kitconcept/volto-dsgvo-banner/8ff49e0767fcb763a77e621800c37cb0b3a8220f/settings.png)

If you view a piece of content where you haven't accepted the cookie for you will be notified and have the option to change the cookies. The add-on does this for the Maps block and for YouTube and Vimeo videos, whose views it replaces.

![Message](https://raw.githubusercontent.com/kitconcept/volto-dsgvo-banner/8ff49e0767fcb763a77e621800c37cb0b3a8220f/message.png)

There is also a block which you can insert on your data protection page to adjust the settings there.

![Block](https://raw.githubusercontent.com/kitconcept/volto-dsgvo-banner/8ff49e0767fcb763a77e621800c37cb0b3a8220f/block.png)

## Installation

Add `@kitconcept/volto-dsgvo-banner` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-dsgvo-banner": "*"
}
```

Add `@kitconcept/volto-dsgvo-banner` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-dsgvo-banner'];
```

## Configuration

Set the options in `config.settings.DSGVOBanner`, before this add-on is loaded to change some of the defaults, or after it:

| Option | What |
| --- | --- |
| `tracker` | `type` is `google` or `matomo`, and `id` the ID of the site there. Matomo also needs `urlBase`. Google takes `gaOptions` and `gtagOptions` |
| `modules` | What visitors can choose: `tracking`, `youtube`, `facebook`, `google`, `vimeo`, `twitter` |
| `showBanner` | `true` asks at the first visit, `false` only where the content needs it |
| `showTechnicallyRequired` | Whether to list the cookies that are always set |
| `privacy_url` | The page with the privacy policy: a path, or an object with a path per language |
| `cssClasses` | The classes of the buttons: `bannerAgreeButton`, `bannerAdjustButton`, `bannerRejectButton` |

The default `tracker` has a made-up Google ID, so always set your own.

To ask for consent in your own components, wrap them in the registered component `CheckPrivacyConsent`, with the `module` they need.

### Block documentation and schema

The `@blocks-schema` support, which publishes the schema and documentation of the DSGVO Banner block (`dsgvoBanner`) from the Volto server, requires Volto 19.6 or later. The add-on keeps working on older Volto 19 without it.

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.
