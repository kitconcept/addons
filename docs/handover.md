# Handover

State on 2027-01-02. Update this file when a step is done, and remove it when all are. The checklist of what is done and left is in https://github.com/kitconcept/addons/issues/19.

## Goal

One repository for all kitconcept add-ons, for Volto and Plone Aurora, as their canonical source for the distributions (`kitconcept.intranet`, `kitconcept-website`). It must stay possible to develop the add-ons together with a distribution, and to test a distribution with the add-ons of this repository. Interoperability and testing matter most.

## Decided by the maintainer

- One monorepo, one folder per add-on, published names unchanged.
- A core per add-on, never a shared one.
- One Python package per add-on that needs a backend. `backend/` is only a demo.
- The contact block has no Aurora part for now.
- Introduction and Infobox have no Aurora add-on. By their nature they are text, so in Aurora they become native Plate blocks.
- Keep the git history of each add-on.
- Volto Light Theme (VLT) stays in its own repository. It is the baseline of the Volto add-ons, so the Volto app here loads its published version, and the add-ons are no longer tested without it.

## What works

Button, Slider, Heading, Separator, Iframe (Volto and Aurora), Contact and Keyword Manager (Volto and Python), bm3-compat, Introduction, Banner, Infobox, Carousel, Highlight, Timeline, DSGVO Banner and Logos (Volto). Both apps build. Lint, unit, backend and browser tests pass, and all images build.

Changed in comparison with the published packages, each with a news fragment: the Button view, the Slider carousel and arrows, the Banner settings without VLT, and the error handling of the contact form.

Seen before the Volto app loaded VLT, not fixed:

- The Separator's group, `teasers`, is not in the block chooser, so editors find it only under "Most used". The published 5.1.0 has the same group, and neither Volto nor VLT defines it.
- From the second slide on, the Slider's "Previous slide" arrow covers part of the "Source" button of an empty slide. The published 7.2.0 has the same arrow styles. Not checked with VLT.

Not tested: the slider's settings in Volto's editor, the Docker Compose stack, a real release, and, with `kitconcept.intranet`, more than [its browser tests and two test pages](distributions/kitconcept.intranet.md).

## Steps

Do them in this order. After each one, report the results and wait for the maintainer.

### 1. First commit, with the history (done)

`scripts/import-history.sh` imported 269 commits, back to 2022, and 96 tags of the first five add-ons. They are on GitHub, with `main`.

Moving a published add-on later works the same way: import first, then change the files in a second commit. Look at the old paths of each repository first (`git log --name-only`): most had `src/` in the root before 2024. Keep the old repositories as they are; archiving them is the maintainer's decision.

### 2. Same versions as the distributions (done)

| | Version |
| --- | --- |
| Volto | 19.9.0 |
| Volto Light Theme | 8.3.2 |
| pnpm in `volto/` | 12.30.1 |
| Vitest | 4, as Aurora already used |
| Plone | 6.2.4 |

The pattern was https://github.com/kitconcept/volto-light-theme/pull/997 and https://github.com/kitconcept/volto-light-theme/pull/998. Plone Aurora and its pnpm are unchanged.

What differs from before in `volto/`:

- pnpm 12 reads no settings from `package.json` or `.npmrc`. They come from `@plone/pnpm-plugin-volto` and `pnpm-workspace.yaml`. Keep the plugin's version in step with Volto's.
- The add-ons are outside `volto/`, so their `i18n` script needs `NODE_PATH`. `make i18n`, `make ci-i18n` and `pnpm i18n` set it.
- The two settings against the "Two Reacts" trap stayed. Both apps passed their browser tests with each app installed last.

### 3. Work with a distribution (done)

`make distribution-test` and `make distribution-start` put the add-ons of this repository into a clone of a distribution, see the README. The workflow "Distribution test" does the same on GitHub: for both distributions on pull requests that change what they install, and by hand. It isn't required for merging.

Results, and the changes a distribution would need: [distributions/kitconcept-website.md](distributions/kitconcept-website.md) and [distributions/kitconcept.intranet.md](distributions/kitconcept.intranet.md). Neither distribution has been changed.

What a distribution needs to take the add-ons from here:

- One `mrs.developer.json` entry that checks out this repository, instead of one per add-on. Its `package` name matches no package, which does no harm.
- Two workspace globs, for `*-core` and `volto-*`, because the packages are one level deeper. Not `aurora-*`: its `catalog:` versions exist only in the Aurora app.
- Overrides for the cores, and the cores in its `build:deps`, or their `dist/` is missing.
- For the Python package, a source with a subdirectory in `[tool.uv.sources]`, and no version pin.
- New lockfiles, so it can't install with a frozen lockfile until they are committed.

### 4. Move the other add-ons

One at a time, each with its history, its checks and the distribution test. Port all its Cypress tests to Playwright in the same pull request: list every `it(...)` of the old repository, accessibility tests included, with the test that covers it, and drop none. Keep what each one asserts. They are outside the package folders, so the history import doesn't bring them. Move the Volto part of all of them first, since the distributions need it, and add Aurora parts by priority. Ask the maintainer for that priority.

The order of the Volto parts, agreed with the maintainer:

| | Add-on | Python | Old browser tests | Aurora part | Size |
| --- | --- | --- | --- | --- | --- |
| 1 | bm3-compat (done) | no | 1 | None, see below | S |
| 2 | Introduction (done) | no | 2 | No add-on: a native Plate block. The text converts already, as a paragraph | S |
| 3 | Banner (done) | no | 1 | Simple shared view, image and text fields | S |
| 4 | Infobox (done) | no | 3, in Playwright | No add-on: a native Plate block | S |
| 5 | Carousel (done) | no | 1 | Share the Embla logic; replace Volto's Teaser body | M |
| 6 | Highlight (done) | no | 1 | Rich text plus fields: its own editor node and a migration, plus image upload and a colour picker that Aurora lacks | M–L |
| 7 | Iframe (done) | no | 1 | Done too, with a core | S |
| 8 | Timeline (done) | no | 1 | Not assessed. It also has a template for the listing block | S |
| 9 | Maintenance Banner (postponed, see below) | yes | 6 | Not assessed. Not a block: a slot above the header, and a control panel | S |
| 10 | Keyword Manager (done) | yes | 1 | Not assessed. Not a block: a control panel | M |
| 11 | DSGVO Banner (done) | no | 1 | A rewrite without Redux and Semantic UI; consent also covers Aurora's Maps and Video | L |
| 12 | Logos (done) | no | 2 | The view comes from VLT (`LogosContainer`); move it into a core when Aurora gets this block | M |
| 13 | Calendar | no | 10 | Needs a search block in Aurora (https://github.com/plone/aurora/issues/41) | XL |

What to know before moving them:

- **Vitest.** The shared configuration resolves `react-intl` from the add-on, so an add-on that doesn't use it needs it in its `devDependencies`, as bm3-compat has.
- **bm3-compat is for Volto only.** It bridges Volto's block models, and Aurora doesn't need it. Only `volto-*` packages may depend on it, with `workspace:^`, as Button does, and Banner, Carousel and Infobox will. Its `BlockWrapper` stays in their Volto view: the cores render only what goes inside it, and never import it.
- **READMEs.** The old release script copied the README of the repository into the package, and the package's `.gitignore` hides it. For each add-on, remove that line and bring the user documentation, the upgrade guide and the credits of the sponsors into the package.
- **Maintenance Banner** waits for two pull requests in its old repository: https://github.com/kitconcept/volto-maintenance-banner/pull/4 and https://github.com/kitconcept/volto-maintenance-banner/pull/5. Each needs a fix first, see the comments there.
- **DSGVO Banner** covers every page until the visitor answers it. The browser tests start with the cookie `confirm_cookies`, set in `volto/acceptance/tests/test.ts`.
- **Logos and Calendar import from VLT:** Logos the component `LogosContainer`, Calendar `Card` and `DefaultSummary`. They keep these imports, with VLT in their `peerDependencies`.
- **Timeline:** its `assets/` folder, with a video of 22.5 MB, was left out of the import. The README shows the screenshot from the old repository.
- **Iframe:** `kitconcept.intranet` shadows `helpers/isValidUrl.js`, so that file has to keep its path. Its packages brought their Storybook stories and guides (`*.stories.*` and `.storybook/`), but this repository has no Storybook that shows them. The old repository has one for each app, in `volto/.storybook` and `aurora/.storybook`. Whether to bring them, for all add-ons, is the maintainer's decision.

The sizes come from reading the code, not from trying. Out of scope unless the maintainer says otherwise: VLT, `kitconcept-core`, `kitconcept.solr`, `plone/form-block` and add-ons of other organisations.

Infobox, Highlight and unknown blocks lose content in Aurora's own conversion, which an add-on can only partly fix. That needs a change in Plone Aurora. The native Plate blocks for Introduction and Infobox must also convert what Volto saved: `introduction` blocks with `value`, and `infoboxBlock` blocks with `value`, `icon`, `title`, `buttonText`, `buttonLink` and `align`.

### 5. Before the first release

Publishing is off. When the maintainer wants it on:

- **Container images:** in `.github/workflows/frontend.yml` and `backend.yml`, set `push:` of the `release` job back to `${{ github.event_name != 'pull_request' }}`. Then every push publishes images.
- **npm and PyPI:** in `.github/workflows/release.yml`, the jobs `publish-pypi` and `publish` run only if the repository variable `PUBLISHING` is `on`. Don't set it before that.
- **Names:** ask whether the image prefix `ghcr.io/kitconcept/kitconcept-addons` and the name in `repository.toml` should follow the repository name, `addons`.

Also for the maintainer to decide:

- **The version.** repoplone gives all packages one version, and npm refuses a lower one as an update. The highest published so far is 7.2.0, of the Slider, so the first shared version has to be 8.0.0 or higher.
- **A release of VLT right after the first one here.** VLT 8.3.2 asks for `@kitconcept/volto-bm3-compat` `^1.0.0-alpha.1`, which the first shared version doesn't match. Without a new VLT, a site without an override installs bm3-compat twice.
- **Trusted publishing** on npm and PyPI for each package, and an environment called `release` on GitHub. New npm packages (`*-core`, `aurora-*`) may need a first manual publish.
- **What happens to the old repositories and their open issues.**

`kitconcept.contactblock` is at 1.0.0a6 on PyPI while `@kitconcept/volto-contact-block` is at 1.0.0 on npm. The distributions pin different alphas, 1.0.0a6 and 1.0.0a5. The shared version ends that.

## Later: broader test coverage

The maintainer will ask for browser tests of all variants and user stories once all this is set up. Don't start it before.
