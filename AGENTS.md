# AGENTS.md

`kitconcept-addons` holds the kitconcept add-ons for Volto and Plone Aurora, blocks and others, in one repository. It is meant to become their canonical source for the kitconcept distributions.

Its GitHub repository is https://github.com/kitconcept/addons, which is public. Nothing is released from it yet. Read `docs/handover.md` for what is decided, what is left and in which order. `README.md` explains the package names and how to add an add-on.

## Rules

- Ask before you commit. Never push, publish, tag a release or create a GitHub repository unless the maintainer asks for that action.
- Publishing is off until the maintainer says otherwise: no container images, npm or PyPI packages, or GitHub releases. Don't turn it on. Step 5 of `docs/handover.md` says how.
- Work on a branch and open a pull request. Don't push to `main` unless the maintainer asks.
- Never change the published npm and PyPI names. Existing sites install them.
- One core per add-on, and only if Volto and Aurora share logic. No core or package may collect several add-ons: a site that installs the slider must get only the slider.
- Never assume a name ends in `-block`. The tools find packages by `volto-*`, `aurora-*`, `*-core` and `pyproject.toml`, in `packages/<addon>/`.
- `volto/core/` and `aurora/core/` are upstream checkouts, and `dist/`, `node_modules/` and `.venv/` are generated. Do not edit them.
- Use `pnpm` in `volto/` and `aurora/`, each with its own version and lock file. There is no root `package.json`. Use `uv` and the Makefile in `backend/`.
- Browser tests are Playwright only, in `volto/acceptance/` and `aurora/acceptance/`. An add-on that moves in brings all its old browser tests, ported, in the same pull request, which lists each one with the test that covers it.
- Each change a user can notice needs a news fragment in the `news/` folder of its package: `+<slug>.<type>` or `<issue>.<type>`, with type `breaking`, `feature`, `bugfix`, `internal` or `documentation`.
- Report a check as passed only after you ran it. If a check fails, show its output.

## Layout

| Path | What |
| --- | --- |
| `packages/<addon>/` | The published packages |
| `volto/` | Volto app with Volto Light Theme, React 18, port 3000 |
| `aurora/` | Plone Aurora app, React 19, port 3100 |
| `backend/` | Demo Plone with the sites `volto` and `aurora`, port 8080, never published |
| `acceptance/volto-blocks.json` | A page saved by Volto that both apps must show |
| `repository.toml` | repoplone 2: apps, packages, and the one version they share |
| `scripts/import-history.sh` | Imports the git history of an add-on repository |
| `scripts/distribution.py` | Puts the add-ons into a clone of a distribution, in `.distributions/` |

The shared version is written per format: `1.0.0-alpha.0` for npm is `1.0.0a0` for Python.

## Commands

Run them from the root, except where a folder is given.

```shell
make install                  # everything
make backend-start            # and in other terminals:
make volto-start              # http://localhost:3000
make aurora-start             # http://localhost:3100
make distribution-test        # the add-ons in kitconcept-website, see README.md
```

## Checks

Run those of the parts you changed. A change in a `*-core` package needs both apps.

| Part | Commands |
| --- | --- |
| Volto | in `volto/`: `pnpm lint`, `pnpm prettier`, `pnpm stylelint`, `pnpm typecheck`, `CI=1 pnpm test`, `pnpm build`, `make ci-i18n` |
| Aurora | in `aurora/`: `pnpm lint`, `pnpm prettier`, `pnpm stylelint`, `pnpm i18n`, `pnpm typecheck`, `CI=1 pnpm test`, `pnpm build` |
| Python | in `backend/`: `make ci-lint`, `make test` |
| Workflows | `uvx --from actionlint-py actionlint` |
| Packages and versions | `uvx --prerelease=allow repoplone versions current` |
| Images | `make build-images` |

Browser tests need three processes, all in `volto/` or all in `aurora/`. The first time, run `make install-acceptance` in that folder.

```shell
make ci-acceptance-backend-start        # Docker, port 55001
make acceptance-frontend-prod-start
make ci-acceptance-test
```

Run Volto's on port 3000: the CORS settings of the test backend accept no other. Stop the first backend before you start the one of the other app, because both use port 55001. The Volto one is built from this repository, since the stock image lacks our Python packages.

Always check a page in the running app after a change in a core, a dependency or a workspace file. The worst bug so far passed the build and every unit test.

## Traps

- **Two Reacts.** A core's `node_modules` holds the React of the app installed last. With the wrong one, Volto crashes when it shows the block ("React error 31"), and Aurora returns a 500. What prevents it:
  - A Volto add-on that uses a core sets `injected: true` for it in `dependenciesMeta`. Aurora add-ons don't.
  - `volto/pnpm-workspace.yaml` sets `dedupeInjectedDeps: false` and `syncInjectedDepsAfterScripts`. pnpm ignores a change there until the lock file is regenerated.
  - `aurora/cores.ts` makes Vite process the cores and what they depend on.
  - After you add or change a core, test each app with the *other* one installed last.
- **Cores** import neither Volto, Aurora, `react-intl`, Redux nor Semantic UI. They get data, translated strings, and link and image components as props, and support React 18 and 19. Their build writes one file per source file (`unbundle` in `tsdown.config.ts`), and `exports` has `./*`. Keep both: without them, no project can shadow a part of the core, or wrap the original.
- **Aurora loses Volto content.** A Volto block type that Aurora doesn't know disappears when the page is converted, for good once someone saves it. Blocks with a `value` array keep only their text. Register the block or a migration (`somersaultBlockMigration`), and test it with data that Volto saved. Examples: `packages/heading/aurora-heading-block/config/`, `packages/button/aurora-button-block/config/`.
- **Native first.** If Aurora has the feature, such as headings and separators, write a migration and settings, not a block.
- **Volto Light Theme (VLT)** is the baseline of the Volto add-ons, and the distributions build on both. The Volto app here loads the published `@kitconcept/volto-light-theme`, at the version pinned in `volto/package.json`, last, as the distributions do.
  - A Volto add-on may import from VLT. Then it has VLT in its `peerDependencies`. A core never does, because Aurora uses it too.
  - VLT needs no add-on to run, except `volto-bm3-compat`. Keep it that way.
  - VLT changes settings of some add-ons and replaces widgets, such as the list editor and the color picker. Much of the CSS of the add-ons lives there too. Aurora packages bring their own CSS.
- **Python packages** need a section in `backend/mx.ini` named like the folder. The README lists the other places.
- **Mail.** Plone needs a sender address, or the contact form returns a 500.
