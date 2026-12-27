### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))

# Recipe snippets for reuse

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

# Settings of the repository, from repository.toml
REPOPLONE ?= uvx --prerelease=allow repoplone
REPOSITORY_SETTINGS := $(shell $(REPOPLONE) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# This folder is the `volto` component
COMPONENT := .components[] | select(.name == "volto")

# The Volto add-ons of the component
ADDON_NAMES := $(call setting,.packages[] | select(.type == "node-volto") | .name)
IMAGE_TAG=latest
IMAGE_NAME=$(call setting,$(COMPONENT) | .image_name):$(IMAGE_TAG)

# Environment variables to be exported
export VOLTO_VERSION := $(call setting,$(COMPONENT) | .volto_version)
export PLONE_VERSION := $(call setting,.components[] | select(.name == "backend") | .base_package_version)

DOCKER_IMAGE=plone/server-dev:${PLONE_VERSION}
# The acceptance image that ../backend builds: Plone with the backend add-ons
# that the blocks need
DOCKER_IMAGE_ACCEPTANCE=$(call setting,.components[] | select(.name == "backend") | .image_name)-acceptance:$(IMAGE_TAG)

# The Plone site of the Volto app, in the backend of `../backend`
PLONE_API_PATH ?= http://localhost:8080/volto
# The Plone site of the acceptance backend
API_PATH ?= http://127.0.0.1:55001/plone

.PHONY: help
help: ## Show this help
	@echo -e "$$(grep -hE '^\S+:.*##' $(MAKEFILE_LIST) | sed -e 's/:.*##\s*/:/' -e 's/^\(.\+\):\(.*\)/\\x1b[36m\1\\x1b[m:\2/' | column -c2 -t -s :)"

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "ADDON_NAMES: $(ADDON_NAMES)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"

# Dev Helpers
.PHONY: clean
clean: ## Clean environment
	@echo "$(RED)==> Cleaning Volto core and node_modules$(RESET)"
	rm -rf core node_modules

.PHONY: install
install: ## Installs the add-on in a development environment
	@echo "$(GREEN)Install$(RESET)"
	pnpm dlx mrs-developer missdev --no-config --fetch-https
	pnpm i
	$(MAKE) build-deps

.PHONY: start
start: ## Starts Volto on port 3000, allowing reloading of the add-on during development
	RAZZLE_DEV_PROXY_API_PATH=$(PLONE_API_PATH) pnpm start

.PHONY: build
build: ## Build a production bundle for distribution of the project with the add-on
	pnpm build

core/packages/registry/dist: $(shell find core/packages/registry/src -type f)
	pnpm --filter @plone/registry build

core/packages/components/dist: $(shell find core/packages/components/src -type f)
	pnpm --filter @plone/components build

# The shared cores, one per block that needs it
CORE_DISTS := $(addsuffix /dist,$(wildcard ../packages/*/*-core))
$(CORE_DISTS): $(shell find ../packages/*/*-core/src -type f)
	pnpm --filter "@kitconcept/$(notdir $(patsubst %/dist,%,$@))" build

.PHONY: build-deps
build-deps: core/packages/registry/dist core/packages/components/dist $(CORE_DISTS) ## Build dependencies

# The add-ons are outside this folder, so Node doesn't find the Babel plugin and
# preset that pnpm hoists to `node_modules` here.
ADDON_NODE_PATH = NODE_PATH=$(CURRENT_DIR)/node_modules

.PHONY: i18n
i18n: ## Sync i18n
	$(ADDON_NODE_PATH) pnpm $(foreach name,$(ADDON_NAMES),--filter $(name)) i18n

.PHONY: ci-i18n
ci-i18n: ## Check if i18n is not synced
	$(ADDON_NODE_PATH) pnpm $(foreach name,$(ADDON_NAMES),--filter $(name)) i18n && git diff -G'^[^\"POT]' --exit-code

.PHONY: format
format: ## Format codebase
	pnpm prettier:fix
	pnpm lint:fix
	pnpm stylelint:fix

.PHONY: lint
lint: ## Lint, or catch and remove problems, in code base
	pnpm lint
	pnpm prettier
	pnpm stylelint --allow-empty-input
	pnpm typecheck

.PHONY: typecheck
typecheck: ## Type check the add-on with tsc
	pnpm typecheck

.PHONY: test
test: ## Run unit tests
	pnpm test

.PHONY: ci-test
ci-test: ## Run unit tests in CI
	# Unit Tests need the i18n to be built
	VOLTOCONFIG=$(CURRENT_DIR)/volto.config.js pnpm --filter @plone/volto i18n
	CI=1 pnpm run test

.PHONY: backend-docker-start
backend-docker-start:	## Starts a Docker-based backend for development
	@echo "$(GREEN)==> Start Docker-based Plone Backend$(RESET)"
	docker run -it --rm --name=backend -p 8080:8080 -e SITE=volto $(DOCKER_IMAGE)

## Acceptance
.PHONY: acceptance-frontend-dev-start
acceptance-frontend-dev-start: ## Start acceptance frontend in development mode
	RAZZLE_API_PATH=$(API_PATH) pnpm start

.PHONY: acceptance-frontend-prod-start
acceptance-frontend-prod-start: ## Start acceptance frontend in production mode
	RAZZLE_API_PATH=$(API_PATH) pnpm build && pnpm start:prod

.PHONY: acceptance-backend-image
acceptance-backend-image: ## Build the image of the acceptance backend
	$(MAKE) -C ../backend acceptance-image-build

.PHONY: acceptance-backend-start
acceptance-backend-start: acceptance-backend-image ## Start backend acceptance server
	docker run -it --rm -p 55001:55001 $(DOCKER_IMAGE_ACCEPTANCE)

.PHONY: ci-acceptance-backend-start
ci-acceptance-backend-start: acceptance-backend-image ## Start backend acceptance server in headless mode for CI
	docker run -i --rm -p 55001:55001 $(DOCKER_IMAGE_ACCEPTANCE)

## Acceptance tests (Playwright)
.PHONY: install-acceptance
install-acceptance: ## Install the Playwright browsers used by the acceptance tests
	pnpm exec playwright install --with-deps chromium

.PHONY: acceptance-test
acceptance-test: ## Start the acceptance tests in interactive (UI) mode
	API_PATH="$(API_PATH)" pnpm exec playwright test --ui

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the acceptance tests in headless mode for CI
	API_PATH="$(API_PATH)" PLAYWRIGHT_HTML_OPEN=never pnpm exec playwright test --reporter=list,html

.PHONY: build-image
build-image:  ## Build Docker Image
	@DOCKER_BUILDKIT=1 docker build .. -t $(IMAGE_NAME) -f Dockerfile --build-arg VOLTO_VERSION=$(VOLTO_VERSION)
