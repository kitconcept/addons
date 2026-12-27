#!/usr/bin/env bash
# Merge the git history of one add-on repository into this one, with its files
# moved to their folder in `packages/`. It creates commits: run it on a branch.
#
#   scripts/import-history.sh <repository> <from>:<to> [<from>:<to> ...]
#
# <repository> is a GitHub repository, such as kitconcept/volto-button-block.
# Each <from> is a folder there, now or in the past, and <to> its folder here.
# Only those folders are imported. Example:
#
#   scripts/import-history.sh kitconcept/volto-button-block \
#     packages/volto-button-block/:packages/button/volto-button-block/ \
#     src/:packages/button/volto-button-block/src/ \
#     locales/:packages/button/volto-button-block/locales/
#
# Tags become `<repository name>/<tag>`, because the repositories share version
# numbers. `#12` in a commit message becomes `<repository>#12`, because it would
# link to an issue of this repository.
#
# Needs git-filter-repo: `brew install git-filter-repo`.
set -euo pipefail

if [ $# -lt 2 ]; then
  sed -n '2,/^set /p' "$0" | sed -E '/^set /d; s/^# ?//'
  exit 1
fi

repository=$1
name=${repository##*/}
shift

cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first: the import needs a clean working tree." >&2
  exit 1
fi

args=()
for mapping in "$@"; do
  args+=(--path "${mapping%%:*}" --path-rename "$mapping")
done

# A fresh clone: git-filter-repo rewrites it, never this repository.
clone=$(mktemp -d)/$name
git clone --quiet --no-local "https://github.com/$repository.git" "$clone"
branch=$(git -C "$clone" branch --show-current)
git -C "$clone" filter-repo --quiet --force "${args[@]}" \
  --tag-rename ":$name/" \
  --message-callback "import re
return re.sub(rb'(?<![\w/#])#(\d+)', b'$repository#\\\\1', message)"

git fetch --quiet --no-tags "$clone" "refs/tags/$name/*:refs/tags/$name/*"
# On its own: a merge of FETCH_HEAD takes everything the last fetch got.
git fetch --quiet --no-tags "$clone" "$branch"
git merge --quiet --no-edit --allow-unrelated-histories \
  -m "Import the history of $repository" FETCH_HEAD
echo "Imported $(git -C "$clone" rev-list --count HEAD) commits of $repository. The clone is in $clone"
