# syntax=docker/dockerfile:1
ARG PLONE_VERSION=6.2.4
FROM plone/server-builder:${PLONE_VERSION} AS builder

WORKDIR /app


# Built from the repository root: `docker build . -f backend/<Dockerfile>`.
# The demo project goes to `src`, and the Python packages to `packages`, where
# `mx.ini` looks for them.
COPY backend/scripts/ scripts/
COPY backend src
COPY packages/contact/kitconcept.contactblock packages/contact/kitconcept.contactblock
COPY packages/keywordmanager/kitconcept.keywordmanager packages/keywordmanager/kitconcept.keywordmanager

# Install local requirements and pre-compile mo files
RUN <<EOT
    set -e
    bin/pip install mxdev uv
    cd /app/src
    # remove potentially existing virtualenv from local build
    rm -rf .venv
    ../bin/mxdev -c mx.ini
    # Not editable, and without the test dependencies
    sed -i -E 's/^-e (.*)\[test\]$/\1/' requirements-mxdev.txt
    ../bin/uv pip install -r requirements-mxdev.txt
    ../bin/python /compile_mo.py
EOT

FROM plone/server-prod-config:${PLONE_VERSION}

LABEL maintainer="kitconcept GmbH" \
      org.label-schema.name="kitconcept-addons-backend" \
      org.label-schema.description="kitconcept add-ons: demo backend image." \
      org.label-schema.vendor="kitconcept GmbH"

# Copy /app from builder
COPY --from=builder /app /app

RUN <<EOT
    set -e
    ln -s /data /app/var
EOT
