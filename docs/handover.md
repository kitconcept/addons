# Handover

State on 2026-12-27. Update this file when a step is done, and remove it when all are.

## Goal

One repository for all kitconcept add-ons, for Volto and Plone Aurora, as their canonical source for the distributions (`kitconcept.intranet`, `kitconcept-website`). It must stay possible to develop the add-ons together with a distribution, and to test a distribution with the add-ons of this repository. Interoperability and testing matter most.

## Decided by the maintainer

- One monorepo, one folder per add-on, published names unchanged.
- A core per add-on, never a shared one.
- One Python package per add-on that needs a backend. `backend/` is only a demo.
- The contact block has no Aurora part for now.
- Keep the git history of each add-on.

## What works

Button, Slider, Heading, Separator (Volto and Aurora) and Contact (Volto and Python). Both apps build. Lint, unit, backend and browser tests pass, and all images build.

Changed in comparison with the published packages, each with a news fragment: the Button view, the Slider carousel and arrows, and the error handling of the contact form.

Seen in the plain Volto app, not fixed, to check with VLT in step 3:

- The Separator's group, `teasers`, is not in the block chooser, so editors find it only under "Most used".
- From the second slide on, the Slider's "Previous slide" arrow covers part of the "Source" button of an empty slide. The published 7.2.0 has the same arrow styles.

Not tested: the add-ons with VLT, the slider's settings in Volto's editor, the Docker Compose stack, a real release, and anything with a distribution.

## Steps

Do them in this order. After each one, report the results and wait for the maintainer.

### 1. First commit, with the history (done)

`scripts/import-history.sh` imported 269 commits, back to 2022, and 96 tags of the five add-ons. They are on GitHub, with `main`.

Moving a published add-on later works the same way: import first, then change the files in a second commit. Look at the old paths of each repository first (`git log --name-only`): most had `src/` in the root before 2024. Keep the old repositories as they are; archiving them is the maintainer's decision.

### 2. Same versions as the distributions

The distributions and VLT use newer versions than this repository. Without this step, step 3 tests two different Voltos.

| | Here | Distributions |
| --- | --- | --- |
| Volto | 19.6.1 | 19.9.0 |
| pnpm in `volto/` | 10.20.0 | 12.30.1 |
| Vitest in `volto/` | 3 | 4 (VLT) |
| Plone | 6.2.3 | 6.2.4 |

Follow https://github.com/kitconcept/volto-light-theme/pull/997 (Volto, pnpm 12 with `@plone/pnpm-plugin-volto`, Vitest 4) and https://github.com/kitconcept/volto-light-theme/pull/998 (Plone). Versions are in `volto/mrs.developer.json`, `volto/package.json`, `volto/pnpm-workspace.yaml`, `volto/Dockerfile`, `backend/pyproject.toml`, both backend Dockerfiles, and what `git grep` finds. Keep the two settings against the "Two Reacts" trap, and test both install orders again.

Done when all checks in `AGENTS.md` pass, in both apps.

### 3. Work with a distribution

Prove this before you move more add-ons. Work on a separate clone of `kitconcept-website` or `kitconcept.intranet`, never on the maintainer's checkout, and push nothing.

Today a distribution checks out each add-on repository in `frontend/packages/` with `mrs.developer.json`, pinned to a tag, and `'packages/**/packages/*'` in its `pnpm-workspace.yaml` finds the add-on inside. The backend installs `kitconcept.contactblock` from PyPI. Both distributions are Volto only.

**a. Develop here and in the distribution at once.** Replace the entries of the add-ons that moved with one checkout of this repository. Expect these problems; none of this is tested:

- The packages are one level deeper. The workspace needs something like `'packages/kitconcept-addons/packages/*/volto-*'` and `'packages/kitconcept-addons/packages/*/*-core'`. Leave out `aurora-*`: its `catalog:` versions exist only in the Aurora app.
- A `mrs.developer.json` entry has one `package` name, and this repository has many.
- The cores must be built, or their `dist/` is missing: the distribution's `build:deps` has to include `@kitconcept/*-core`.
- `overrides` pins each add-on to `workspace:*`. The cores may need the same.
- Python: a path or git source with a subdirectory, in `[tool.uv.sources]` of the distribution's `pyproject.toml`.
- Until this repository is on GitHub, use a local path.

**b. Test a distribution from here.** One command, for example `make distribution-test DISTRIBUTION=kitconcept-website`, that clones the distribution at a given ref in an ignored folder, puts this repository's packages in place, builds it, starts it, and runs its own browser tests. Then a workflow that does the same, on demand and before a release. Also make it possible to only start it, to look at it.

Done when the distribution shows a page with Button, Slider, Heading, Separator and Contact from this repository, with VLT's styles, its own browser tests pass, and a change in a `volto-*` package here shows up there. First run its tests without our packages, to know which ones failed before.

### 4. Move the other add-ons

One at a time, each with its history, its checks and the distribution test. Port all its Cypress tests to Playwright in the same pull request: list every `it(...)` of the old repository, accessibility tests included, with the test that covers it, and drop none. Keep what each one asserts. They are outside the package folders, so the history import doesn't bring them. Move the Volto part of all of them first, since the distributions need it, and add Aurora parts by priority. Ask the maintainer for that priority.

| Add-on | Python | Aurora part | Size |
| --- | --- | --- | --- |
| Introduction | no | Text converts already, but needs an intro style | S |
| Banner | no | Simple shared view, image and text fields | S |
| bm3-compat | no | None: it only bridges Volto block models | Volto only |
| Logos | no | The view comes from VLT (`LogosContainer`); move it into the core | M |
| Carousel | no | Share the Embla logic; replace Volto's Teaser body | M |
| Infobox | no | Rich text plus fields: its own editor node and a migration | M |
| Highlight | no | As Infobox, plus image upload and a colour picker that Aurora lacks | M–L |
| DSGVO Banner | no | A rewrite without Redux and Semantic UI; consent also covers Aurora's Maps and Video | L |
| Calendar | no | Needs a search block in Aurora (https://github.com/plone/aurora/issues/41) | XL |
| Iframe | no | Not assessed | ? |
| Timeline | no | Not assessed | ? |
| Maintenance Banner | yes | Not assessed | ? |
| Keyword Manager (`kitconcept/kitconcept-keywordmanager`) | yes | Not assessed | ? |

The sizes come from reading the code, not from trying. Out of scope unless the maintainer says otherwise: VLT, `kitconcept-core`, `kitconcept.solr`, `plone/form-block` and add-ons of other organisations.

Infobox, Highlight and unknown blocks lose content in Aurora's own conversion, which an add-on can only partly fix. That needs a change in Plone Aurora.

### 5. Before the first release

Publishing is off. When the maintainer wants it on:

- **Container images:** in `.github/workflows/frontend.yml` and `backend.yml`, set `push:` of the `release` job back to `${{ github.event_name != 'pull_request' }}`. Then every push publishes images.
- **npm and PyPI:** in `.github/workflows/release.yml`, the jobs `publish-pypi` and `publish` run only if the repository variable `PUBLISHING` is `on`. Don't set it before that.
- **Names:** ask whether the image prefix `ghcr.io/kitconcept/kitconcept-addons` and the name in `repository.toml` should follow the repository name, `addons`.

Also for the maintainer to decide:

- **The version.** repoplone gives all packages one version, and npm refuses a lower one as an update. The highest published so far is 7.2.0, of the Slider, so the first shared version has to be 8.0.0 or higher.
- **Trusted publishing** on npm and PyPI for each package, and an environment called `release` on GitHub. New npm packages (`*-core`, `aurora-*`) may need a first manual publish.
- **What happens to the old repositories and their open issues.**

`kitconcept.contactblock` is at 1.0.0a6 on PyPI while `@kitconcept/volto-contact-block` is at 1.0.0 on npm. The distributions pin different alphas, 1.0.0a6 and 1.0.0a5. The shared version ends that.

## Later: broader test coverage

The maintainer will ask for browser tests of all variants and user stories once all this is set up. Don't start it before.
