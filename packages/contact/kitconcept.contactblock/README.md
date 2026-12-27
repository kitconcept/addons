# `kitconcept.contactblock`

The backend of the contact block for Volto. It provides:

- the `Person` content type, from [`collective.person`](https://pypi.org/project/collective.person/);
- a serializer that adds the current data of each person to the block;
- the `@contact-form` and `@form-ticket` services, which the contact form uses to send messages.

## Installation

Add `kitconcept.contactblock` to the dependencies of your Plone project, then install the add-on in the site. The frontend add-on is [`@kitconcept/volto-contact-block`](https://www.npmjs.com/package/@kitconcept/volto-contact-block). Both have the same version.

## Develop

`make backend-install` and `make backend-test`, at the root of the [repository](https://github.com/kitconcept/addons).

## License

The project is licensed under GPLv2.
