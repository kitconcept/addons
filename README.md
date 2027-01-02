# kitconcept-addons

The kitconcept add-ons for Volto and Plone Aurora in one repository, with the repoplone 2 layout. Nothing is released from it yet.

| Block | Volto | Aurora | Shared core |
| --- | --- | --- | --- |
| Button | `volto-button-block` | `aurora-button-block`: a block | `button-block-core` |
| Slider | `volto-slider-block` | `aurora-slider-block`: a block | `slider-block-core` |
| Contact | `volto-contact-block`, with the backend `kitconcept.contactblock` | none yet | none |
| Separator | `volto-separator-block` | `aurora-separator-block`: settings for the native separator, and a migration | none |
| Heading | `volto-heading-block` | `aurora-heading-block`: a migration to native headings | none |
| Iframe | `volto-iframe-block` | `aurora-iframe-block`: a block | `iframe-block-core` |
| Introduction | `volto-introduction-block` | none: to become a native Plate block | none |
| Infobox | `volto-infobox-block` | none: to become a native Plate block | none |
| Banner | `volto-banner-block` | none yet | none |
| Carousel | `volto-carousel-block` | none yet | none |
| Highlight | `volto-highlight-block` | none yet | none |
| Timeline | `volto-timeline-block` | none yet | none |
| Keyword Manager | `volto-keywordmanager`, with the backend `kitconcept.keywordmanager` | none yet | none |
| DSGVO Banner | `volto-dsgvo-banner` | none yet | none |
| Logos | `volto-logos-block` | none yet | none |

`volto-bm3-compat`, which some of the Volto blocks use, is for Volto only.

The Volto add-ons build on [Volto Light Theme](https://github.com/kitconcept/volto-light-theme), which stays in its own repository. The Volto app here loads its published version.

See [docs/handover.md](docs/handover.md) for the state and the next steps, and [AGENTS.md](AGENTS.md) for the checks and the traps.

## Develop

```shell
make volto-install aurora-install
make backend-install   # Plone, with a demo site per frontend
make volto-start    # http://localhost:3000
make aurora-start   # http://localhost:3100
```

## Try the add-ons in a distribution

```shell
make distribution-test                 # the browser tests of kitconcept-website
make distribution-test DISTRIBUTION=kitconcept.intranet
make distribution-start                # or only start it, on http://localhost:3000
make distribution-sync                 # copy changes in packages/ to the running one
```

`scripts/distribution.py` clones the distribution into `.distributions/`, takes its add-ons and `kitconcept.contactblock` from `packages/` instead of their repositories and PyPI, and installs it. Nothing is pushed, and each run resets the files it changed. Choose with `DISTRIBUTION` and `REF`, and compare with `BASELINE=1`, which leaves the distribution as it is. `SHARD=1/3` runs one of three parts of the tests, as the workflow does. `make distribution-test` needs the ports 3000 and 55001, `make distribution-start` 3000 and 8080. The intranet also needs Docker, for Solr and Tika, on the ports 8983 and 9998. The workflow "Distribution test" runs the same on pull requests that change what the distributions install, and by hand. It isn't required for merging.

## Packages

Each add-on has a folder in `packages/`, with its packages. A package's folder has the package's name, without the npm scope:

| Package | Folder | When |
| --- | --- | --- |
| Shared core | `packages/<addon>/<name>-core` | Volto and Aurora share logic |
| Volto add-on | `packages/<addon>/volto-<name>` | The add-on supports Volto |
| Aurora add-on | `packages/<addon>/aurora-<name>` | The add-on supports Aurora |
| Python add-on | `packages/<addon>/kitconcept.<name>` | The add-on needs a backend |

For a block, `<name>` ends in `-block` (in Python, `block`), as in `packages/button/volto-button-block`. Other add-ons leave that out. The tools find the packages by `volto-`, `aurora-`, `-core` and `pyproject.toml`.

## Add an add-on

These steps are for a block. For another kind of add-on, leave out `-block`, and step 5 if it isn't content.

1. Add `packages/<name>/volto-<name>-block` and `packages/<name>/aurora-<name>-block`. Their Vitest, ESLint and TypeScript configurations extend the ones of the apps.
2. Add its host-neutral parts, if any, to a core of its own, `packages/<name>/<name>-block-core`, so that a site installs only the blocks it uses. The add-ons that use a core set `injected` for it in `dependenciesMeta`, in Volto only.
3. If the block needs a backend, add `packages/<name>/kitconcept.<name>block`, a Python package of its own. It needs a section in `backend/mx.ini`, a `COPY` in both Dockerfiles in `backend/`, its profile in the acceptance settings (`backend/Dockerfile.acceptance` and `backend/Makefile`), and a dependency in `backend/pyproject.toml`. It goes to PyPI, with the version of the others.
4. Add each package to the dependencies of its app, and to `repository.toml`. A Volto add-on that imports from Volto Light Theme has it in its `peerDependencies`. Add Volto packages and cores also to the `overrides` in `volto/pnpm-workspace.yaml`, as the distributions do, so that pnpm never installs a published copy of them.
5. Add an example to `acceptance/volto-blocks.json`, which both apps test.

Scripts, workspaces, container images and workflows find the packages by these names.
