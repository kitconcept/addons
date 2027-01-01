# kitconcept.intranet with these add-ons

Tried on 2026-12-30 with `kitconcept.intranet` at `0d28e67` and this repository at `52156f8`: Volto 19.9.0, VLT 8.3.1 and Plone 6.2.4.

## Results

| The intranet's browser tests | Unchanged | With these add-ons |
| --- | --- | --- |
| Its own and VLT's (557) | 556 passed, 1 failed | 557 passed |
| Accessibility (11) | 11 passed | 11 passed |

The one failure, VLT's `common/blocks/blocks-indexing.test.ts:11`, is flaky: it passed three times when run again, still unchanged.

A test page with Button, Slider, Heading and Separator, and one with Contact, look the same in both: the view pages and the contact form are identical pixel for pixel, and so are the editor with each block selected, apart from a few pixels in one screenshot. The slides of the test page show no image, in both.

The intranet searches with Solr and Tika. `make distribution-test` and `make distribution-start` start them in containers of their own and remove those afterwards, so the containers and data of a development setup of the intranet are left alone. They need the ports 8983 and 9998 free.

Not tried: sending the contact form, the slider's and the other blocks' settings in the editor, and `make distribution-sync`.

### With bm3-compat

Tried on 2026-12-31, with the same commit of the intranet and `volto-bm3-compat` also taken from here: 556 of 557 browser tests and all 11 accessibility tests passed. The failure is `blocks-indexing.test.ts:11`, the one that also failed with the intranet unchanged. It passed ten times when run again, with these add-ons.

## Changes to the intranet

Not tried. They are of the same kind as [the website's](kitconcept-website.md#proposed-changes-to-the-website): one `mrs.developer.json` entry instead of volto-bm3-compat, volto-button-block, volto-heading-block, volto-separator-block, volto-slider-block and volto-contact-block, the two workspace globs, the overrides and `build:deps` for the two cores, and a `[tool.uv.sources]` entry instead of the pin of `kitconcept.contactblock` (1.0.0a6 in the intranet, whose code is the same as here).
