# Keyword Manager for Volto (@kitconcept/volto-keywordmanager)

[![npm](https://img.shields.io/npm/v/@kitconcept/volto-keywordmanager)](https://www.npmjs.com/package/@kitconcept/volto-keywordmanager)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://kitconcept.com/kitconcept-white.svg">
  <img width="300" alt="kitconcept, GmbH" src="https://kitconcept.com/kitconcept-black.svg">
</picture>

The **Keyword Manager** is a Plone 6 add-on that lets content editors keep their site's keywords (also called subjects or tags) clean and consistent — without needing developer support. From a dedicated control panel, editors can rename, merge, and delete keywords, and every content item on the site is updated automatically.

This is the frontend. It needs the backend package [`kitconcept.keywordmanager`](https://pypi.org/project/kitconcept.keywordmanager/).

> [!WARNING]
> This add-on is designed to work with [volto-light-theme](https://github.com/kitconcept/volto-light-theme). If your site uses a different theme, you will need to provide your own styles or import the existing ones manually: `import "@kitconcept/volto-keywordmanager/theme/_main.scss"`. See the [Volto theming documentation](https://6.docs.plone.org/volto/theming/theming-a-base-theme.html) for details.

![Keyword Manager](https://raw.githubusercontent.com/kitconcept/kitconcept-keywordmanager/31bfe7aa8ca1121ba1774f403d51b4583f379721/assets/Keyword_Manager.png)

## Features

- **Browse all keywords** currently in use, sorted by name or by number of occurrences.
- **Filter keywords** to quickly find a specific term in a long list.
- **Rename a keyword** — the new name is applied to every content item that uses it automatically.
- **Merge keywords** — combine synonyms, fix typos, or resolve ambiguities by merging multiple keywords into one canonical term; all affected content is updated in one step.
- **Delete keywords** — remove terms that are no longer needed.
- **Manage multiple keyword fields** — works with the standard `Subject` field and any other keyword-type index in the catalog.

## Installation

Add `@kitconcept/volto-keywordmanager` to your `package.json`:

```json
"dependencies": {
    "@kitconcept/volto-keywordmanager": "*"
}
```

Add `@kitconcept/volto-keywordmanager` to your `volto.config.js`:

```javascript
const addons = ['@kitconcept/volto-keywordmanager'];
```

Then add `kitconcept.keywordmanager` to the dependencies of your Plone project, and install it in the site from the **Add-ons** control panel. Both packages have the same version.

## Usage

Once installed, the Keyword Manager is available in the Plone site control panel.
Start by selecting the keyword field you want to manage, then sort, filter, rename, merge, or delete individual keywords.
Every content item using an affected keyword is updated automatically.

## Configuration

This package allows for some configuration through the Keyword Manager Settings controlpanel.

Both the `ignore_indexes` and the `always_reindex` options are expected to be comma-separated strings.

The `ignore_indexes` option allows you to exclude indexes of type KeywordIndex from being managable by the Keyword Manager.

To see possible values for the `ignore_indexes` option, run `make console` from the backend dir of your project & do the following:

```py
>>> from zope.component.hooks import setSite
>>> from plone import api
>>> setSite(app.Plone)
>>> catalog = api.portal.get_tool("portal_catalog")
>>> idxs = catalog.index_objects()
>>> [i.id for i in idxs if i.meta_type == "KeywordIndex"]
```

It will return something like this:

```py
['Subject', 'allowedRolesAndUsers', 'getRawRelatedItems', 'object_provides', 'block_types']
```

To see possible values for the `always_reindex` option, run `make console` from the backend dir of your project & do the following:

```py
>>> from zope.component.hooks import setSite
>>> from plone import api
>>> setSite(app.Plone)
>>> catalog = api.portal.get_tool("portal_catalog")
>>> catalog.indexes()
```

It will return something like this:

```py
dict_keys(['Creator', 'Date', 'Description', 'SearchableText', 'Subject', 'Title', 'Type', 'UID', 'allowedRolesAndUsers', 'created', 'effective', 'effectiveRange', 'expires', 'getId', 'getObjPositionInParent', 'getRawRelatedItems', 'id', 'in_reply_to', 'is_default_page', 'is_folderish', 'exclude_from_nav', 'modified', 'object_provides', 'path', 'portal_type', 'review_state', 'sortable_title', 'cmf_uid', 'start', 'end', 'sync_uid', 'block_types'])
```

## Development

This package is developed in https://github.com/kitconcept/addons, together with the other kitconcept add-ons. See its README.

## License

The project is licensed under the MIT license.

## Credits

This add-on is based on code from Products.PloneKeywordManager, adapted and extended for Plone 6 & Volto.

### Origins of PloneKeywordManager

PloneKeywordManager was originally written by Maik Jablonski at the Plone Paderborn Sprint in September 2003, an event funded by the Bertelsmann Foundation. Alexander Limi of Plone Solutions contributed the initial user interface updates and setup code, and Joe Geldart of Netalley Networks later brought the templates up to the Plone 2.0 format. Maik Jablonski subsequently donated the code to the Collective, allowing the community to maintain and extend it going forward.

Since then, the package has been maintained and updated through successive Plone releases by numerous contributors within the Plone Collective. The full list of contributors is available on [GitHub](https://github.com/collective/Products.PloneKeywordManager/graphs/contributors/).

### This add-on

Building on that foundation, this package was created by the kitconcept GmbH to bring keyword management to Volto.

### Long-term goal: bringing keyword management into Plone core

There is an ongoing effort to bring keyword-management functionality into Plone core itself, tracked as [PLIP: Keyword Manager](https://github.com/plone/volto/issues/5300). This add-on is intended as a step toward that goal, a working, up-to-date implementation that can inform (and hopefully eventually be folded into) that core integration. Getting there will require several steps: stabilizing the add-on for Plone 6, gathering community feedback, aligning with the Volto/core UI patterns, and going through the PLIP review process. Contributions and feedback toward that end are welcome.

Thanks to Maik Jablonski and everyone who has contributed to Products.PloneKeywordManager over the years for the original work this builds on.
