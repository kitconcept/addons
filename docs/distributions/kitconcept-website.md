# kitconcept-website with these add-ons

Tried on 2026-12-27 with `kitconcept-website` at `618266b` (2.5.0 plus one commit) and this repository at `d3e5803`: Volto 19.9.0, VLT 8.3.2 and Plone 6.2.4 on both sides.

## Results

| The website's browser tests | Unchanged | With these add-ons |
| --- | --- | --- |
| Its own and VLT's (294) | 293 passed, 1 failed | 293 passed, 1 failed |
| Accessibility (8) | 8 passed | 8 passed |

The two failures are different tests, and both are flaky: `nav-title.test.ts:69` (unchanged) and VLT's `common/blocks/blocks-table.test.ts:27` (with these add-ons) passed when run again, three and five times.

Pages with Button, Slider, Heading, Separator and Contact look the same in both. The view pages and the contact form are identical pixel for pixel; the edit pages differ only in anti-aliasing. The slides of the test page show no image, in both.

The cores get the website's React 18. A temporary change in `volto-heading-block` and `button-block-core` showed up in the running site after `make distribution-sync`.

Not tried: sending the contact form, the slider's and the other blocks' settings in the editor, Aurora (the website has none), and `kitconcept.intranet`.

### With bm3-compat

Tried on 2026-12-31, with the same commit of the website and `volto-bm3-compat` also taken from here: 293 of 294 browser tests and all 8 accessibility tests passed. The failure is `blocks-table.test.ts:27` again. It is just as unreliable without these add-ons: of 40 runs each, 24 failed with the website unchanged and 29 with these add-ons, always with an empty first cell after deleting columns.

## Proposed changes to the website

For the website to take the add-ons from here. They were tried on a local clone: the frontend and backend installed, `pnpm build`, the frontend image and the acceptance backend image built. The browser tests ran with the copy that `make distribution-test` makes, not with this setup. Nothing was pushed to the website.

```diff
--- a/frontend/mrs.developer.json
+++ b/frontend/mrs.developer.json
 Remove the entries volto-bm3-compat, volto-button-block, volto-heading-block,
 volto-separator-block, volto-slider-block and volto-contact-block, and add:
+  "kitconcept-addons": {
+    "develop": true,
+    "output": "packages",
+    "package": "kitconcept-addons",
+    "url": "git@github.com:kitconcept/addons.git",
+    "https": "https://github.com/kitconcept/addons.git",
+    "branch": "main"
+  },

--- a/frontend/pnpm-workspace.yaml
+++ b/frontend/pnpm-workspace.yaml
 packages:
   - 'packages/kitconcept-website'
+  - 'packages/kitconcept-addons/packages/*/*-core'
+  - 'packages/kitconcept-addons/packages/*/volto-*'
 overrides:
+  '@kitconcept/button-block-core': 'workspace:*'
+  '@kitconcept/slider-block-core': 'workspace:*'

--- a/frontend/package.json
+++ b/frontend/package.json
-    "build:deps": "pnpm --filter @plone/registry --filter @plone/components build",
+    "build:deps": "pnpm --filter @plone/registry --filter @plone/components --filter \"@kitconcept/*-core\" build",

--- a/backend/pyproject.toml
+++ b/backend/pyproject.toml
 dependencies = [
-    "kitconcept.contactblock==1.0.0a5",
+    "kitconcept.contactblock",
 [tool.uv.sources]
+"kitconcept.contactblock" = { git = "https://github.com/kitconcept/addons.git", subdirectory = "packages/contact/kitconcept.contactblock", rev = "d3e5803a8c34692a164c8e557df86abc5cebda7a" }
```

Then `pnpm install` in `frontend/` and `uv sync` in `backend/`, and commit both lockfiles.

Before the website merges this:

- `branch: main` follows this repository as it changes. Once there is a release, use its tag, in `mrs.developer.json` and as `rev`.
- The contact block's version here, 1.0.0a0, is lower than the 1.0.0a5 that the website installs from PyPI. The first release from here ends that, see [the handover](../handover.md).
