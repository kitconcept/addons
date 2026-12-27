# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f volto/Dockerfile`.
ARG VOLTO_VERSION=latest
FROM plone/frontend-builder:${VOLTO_VERSION} AS builder

# The workspace names the add-ons as `../packages/<block>/<name>`, but the builder's
# pnpm installs nothing in projects outside `/app`. They go to
# `/app/packages/<block>/<name>` instead, and the workspace and the lockfile are
# rewritten to match.
COPY --chown=node packages /app/packages
COPY --chown=node volto/volto.config.js /app/
COPY --chown=node volto/package.json volto/.pnpmfile.cjs /app/
COPY --chown=node volto/mrs.developer.json /app/
COPY --chown=node volto/pnpm-workspace.yaml /app/
COPY --chown=node volto/pnpm-lock.yaml /app/pnpm-lock.yaml

RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
    set -e
    # Keep pnpm from asking to recreate the image's node_modules: there's no
    # TTY here.
    export CI=true
    sed -i 's#\.\./packages/#packages/#' pnpm-workspace.yaml pnpm-lock.yaml
    pnpm dlx mrs-developer missdev --no-config --fetch-https
    # The paths were rewritten above, so the lockfile can't be frozen
    pnpm install --no-frozen-lockfile
    pnpm build:deps
    # The builder's `build:deps` does not build the shared core package, and
    # the add-on imports its `dist`, so build it here, as the Aurora image does.
    pnpm --filter "@kitconcept/*-core" build
    pnpm build
    # Remove the devDependencies from node_modules before copying to runtime
    pnpm install --prod --no-frozen-lockfile
EOT

FROM plone/frontend-prod-config:${VOLTO_VERSION}

LABEL maintainer="kitconcept GmbH" \
      org.label-schema.name="kitconcept-addons-volto" \
      org.label-schema.description="kitconcept add-ons: Volto frontend image." \
      org.label-schema.vendor="kitconcept GmbH"

COPY --from=builder /app/ /app/

# Store pnpm and its config dependencies in the image. Otherwise the container
# downloads them on every start, and can't start without access to npm.
RUN pnpm --filter @plone/volto exec true
