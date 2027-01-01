# `kitconcept.keywordmanager`

The backend of the Keyword Manager for Volto, a Plone add-on that lets editors rename, merge and delete keywords (also called subjects or tags) in a whole site. It provides:

- the `@keywords` and `@keyword-indexes` services;
- a utility that changes and deletes keywords, and updates the content that uses them;
- the control panel "Keyword Manager Settings", and the permission `kitconcept.keywordmanager: Manage Keywords`.

## Installation

Add `kitconcept.keywordmanager` to the dependencies of your Plone project, then install the add-on in the site. The frontend add-on is [`@kitconcept/volto-keywordmanager`](https://www.npmjs.com/package/@kitconcept/volto-keywordmanager). Both have the same version.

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
[
    "Subject",
    "allowedRolesAndUsers",
    "getRawRelatedItems",
    "object_provides",
    "block_types",
]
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
dict_keys([
    "Creator",
    "Date",
    "Description",
    "SearchableText",
    "Subject",
    "Title",
    "Type",
    "UID",
    "allowedRolesAndUsers",
    "created",
    "effective",
    "effectiveRange",
    "expires",
    "getId",
    "getObjPositionInParent",
    "getRawRelatedItems",
    "id",
    "in_reply_to",
    "is_default_page",
    "is_folderish",
    "exclude_from_nav",
    "modified",
    "object_provides",
    "path",
    "portal_type",
    "review_state",
    "sortable_title",
    "cmf_uid",
    "start",
    "end",
    "sync_uid",
    "block_types",
])
```

## REST API

### GET `/@keywords` (or `/path/to/page/@keywords`)

| Parameter    | Source | Type / Values               | Required | Default   | Description                 |
| ------------ | ------ | --------------------------- | -------- | --------- | --------------------------- |
| `idx`        | form   | string                      | no       | "Subject" | The keyword index to query. |
| `sort_order` | form   | "ascending" or "descending" | no       | —         | The sort order of results.  |
| `sort_on`    | form   | "keyword" or "occurrence"   | no       | —         | The field to sort on.       |

### PATCH `/@keywords` (or `/path/to/page/@keywords`)

| Parameter      | Source | Type / Values | Required | Default   | Description                            |
| -------------- | ------ | ------------- | -------- | --------- | -------------------------------------- |
| `idx`          | form   | string        | no       | "Subject" | The keyword index to query.            |
| `new_keyword`  | body   | string        | yes      | —         | The name of the keyword to be created. |
| `old_keywords` | body   | list[string]  | yes      | —         | The old keywords to be deleted.        |

### DELETE `/@keywords` (or `/path/to/page/@keywords`)

| Parameter | Source | Type / Values | Required | Default   | Description                             |
| --------- | ------ | ------------- | -------- | --------- | --------------------------------------- |
| `idx`     | form   | string        | no       | "Subject" | The keyword index to query.             |
| `items`   | body   | list          | yes      | —         | The name of the keywords to be deleted. |

### GET `/@keyword-indexes`

No parameters.

## Utility

Getting the utility.

```py
from kitconcept.keywordmanager.interfaces import IKeywordManager
from zope.component import getUtility

km = getUtility(IKeywordManager)
```

## Develop

`make backend-install` and `make backend-test`, at the root of the [repository](https://github.com/kitconcept/addons).

## License

The project is licensed under GPLv2.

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
