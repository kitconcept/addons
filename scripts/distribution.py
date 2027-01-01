#!/usr/bin/env python3
"""Try the add-ons of this repository in a distribution.

Clones a distribution into `.distributions/`, replaces the add-ons it takes
from elsewhere with the ones in `packages/`, and tests or starts it. The clone
is disposable: every run resets the files it changes. Nothing is pushed.

    scripts/distribution.py test kitconcept-website
    scripts/distribution.py start kitconcept-website --ref 2.5.0
    scripts/distribution.py sync kitconcept-website

`test --shard 1/3` runs the first of three parts of the browser tests, to spread
them over several machines.

With `--baseline` the distribution stays as it is, in a clone of its own, to
compare with.
"""

import argparse
import contextlib
import json
import os
import re
import shlex
import shutil
import signal
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLONES = ROOT / ".distributions"
REPOSITORY_URL = "https://github.com/kitconcept/{}.git"
# Where the add-ons go in the distribution's frontend: the layout that a checkout
# of this repository with mrs-developer would have.
CHECKOUT = "packages/kitconcept-addons"
BACKEND_URL = "http://127.0.0.1:55001/plone"
FRONTEND_URL = "http://localhost:3000"
# Some distributions search with Solr, and extract file contents with Tika.
SOLR_URL = "http://127.0.0.1:8983/solr/plone/admin/ping"
SOLR_PORTS = (8983, 9998)


def run(*command, cwd, check=True, **env):
    print(f"==> {' '.join(command)}  (in {Path(cwd).relative_to(ROOT)})", flush=True)
    return subprocess.run(
        command, cwd=cwd, check=check, env={**os.environ, **env}
    ).returncode


def volto_packages():
    """The npm names of the Volto add-ons, and of the cores, of this repository."""
    names = {"volto-*": [], "*-core": []}
    for pattern, found in names.items():
        for manifest in sorted(ROOT.glob(f"packages/*/{pattern}/package.json")):
            found.append(json.loads(manifest.read_text())["name"])
    return names["volto-*"], names["*-core"]


def python_packages():
    return sorted(path.parent for path in ROOT.glob("packages/*/*/pyproject.toml"))


def clone(distribution, ref, folder):
    if not folder.exists():
        CLONES.mkdir(exist_ok=True)
        run("git", "clone", REPOSITORY_URL.format(distribution), str(folder), cwd=ROOT)
    run("git", "fetch", "--tags", "origin", ref, cwd=folder)
    run("git", "checkout", "--force", "--detach", "FETCH_HEAD", cwd=folder)


def copy_packages(folder):
    """Copy `packages/`, with uncommitted changes, without what git ignores."""
    target = folder / "frontend" / CHECKOUT
    listed = subprocess.run(
        [
            "git",
            "ls-files",
            "-z",
            "--cached",
            "--others",
            "--exclude-standard",
            "--",
            "packages",
        ],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    ).stdout.split("\0")
    wanted = {name for name in listed if name and (ROOT / name).is_file()}
    for name in wanted:
        source, copy = ROOT / name, target / name
        # Leave unchanged files alone, so that a running dev server only
        # reloads what changed.
        if copy.is_file() and copy.read_bytes() == source.read_bytes():
            continue
        copy.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, copy)
    # Remove what is gone here. `node_modules`, `dist` and `build` are the
    # distribution's own.
    for path, folders, files in os.walk(target / "packages"):
        folders[:] = [f for f in folders if f not in ("node_modules", "dist", "build")]
        for file in files:
            copy = Path(path) / file
            generated = file == ".DS_Store" or file.endswith((".pyc", ".mo"))
            if not generated and str(copy.relative_to(target)) not in wanted:
                copy.unlink()


def replace(text, pattern, replacement, what):
    text, count = re.subn(pattern, replacement, text, count=1, flags=re.MULTILINE)
    if not count:
        sys.exit(f"Could not {what}: the distribution's layout has changed.")
    return text


def use_addons(folder):
    """Point the distribution at the add-ons of this repository."""
    addons, cores = volto_packages()
    frontend, backend = folder / "frontend", folder / "backend"

    # The distribution no longer checks out the add-ons from their repositories.
    developer = frontend / "mrs.developer.json"
    sources = json.loads(developer.read_text())
    # Nor this repository, if it already takes the add-ons from it.
    kept = {
        k: v
        for k, v in sources.items()
        if v.get("package") not in addons
        and "kitconcept/addons" not in v.get("https", "")
    }
    developer.write_text(json.dumps(kept, indent=2) + "\n")
    for key in sources.keys() - kept.keys():
        shutil.rmtree(frontend / "packages" / key, ignore_errors=True)
    # After the removal above, which may include a checkout in the same place.
    copy_packages(folder)

    # Add our packages to the workspace. Not `aurora-*`: their `catalog:`
    # versions exist only in the Aurora app.
    workspace = frontend / "pnpm-workspace.yaml"
    text = workspace.read_text()
    globs = "".join(
        f"  - '{CHECKOUT}/packages/*/{kind}'\n"
        for kind in ("*-core", "volto-*")
        if f"'{CHECKOUT}/packages/*/{kind}'" not in text
    )
    text = replace(text, r"^packages:\n", f"packages:\n{globs}", "add to the workspace")
    overrides = "".join(
        f"  '{name}': 'workspace:*'\n" for name in cores if f"'{name}':" not in text
    )
    text = replace(text, r"^overrides:\n", f"overrides:\n{overrides}", "add overrides")
    workspace.write_text(text)

    # The Python packages come from here instead of PyPI.
    pyproject = backend / "pyproject.toml"
    text = pyproject.read_text()
    for package in python_packages():
        name = package.name
        quoted = re.escape(name)
        # Drop the pin, both of the dependency and of a constraint.
        text, count = re.subn(rf'"{quoted}\s*[=<>~!][^"]*"', f'"{name}"', text)
        if not count and f'"{name}"' not in text:
            continue
        relative = os.path.relpath(
            frontend / CHECKOUT / package.relative_to(ROOT), backend
        )
        source = f'"{name}" = {{ path = "{relative}", editable = true }}\n'
        # Replace a source that the distribution already has.
        text = re.sub(rf'^"?{quoted}"?\s*=\s*\{{.*\}}\n', "", text, flags=re.MULTILINE)
        text = replace(
            text,
            r"^\[tool\.uv\.sources\]\n",
            f"[tool.uv.sources]\n{source}",
            "add a uv source",
        )
    pyproject.write_text(text)


def install(folder, addons):
    frontend = folder / "frontend"
    if addons:
        run(
            "pnpm",
            "dlx",
            "mrs-developer",
            "missdev",
            "--no-config",
            "--fetch-https",
            cwd=frontend,
            CI="true",
        )
        # The workspace changed, so the lockfile can't stay as it is.
        run("pnpm", "install", "--no-frozen-lockfile", cwd=frontend, CI="true")
        run("pnpm", "build:deps", cwd=frontend)
        run("pnpm", "--filter", "@kitconcept/*-core", "build", cwd=frontend)
    else:
        run("make", "frontend-install", cwd=folder, CI="true")
    run("make", "-C", "backend", "install", cwd=folder)


def check_sources(folder):
    """Fail if the site would use another copy of our packages."""
    addons, cores = volto_packages()
    frontend = folder / "frontend"
    expected = (frontend / CHECKOUT).resolve()
    listed = subprocess.run(
        ["pnpm", "list", "--recursive", "--depth", "-1", "--json"],
        cwd=frontend,
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    found = {item["name"]: Path(item["path"]).resolve() for item in json.loads(listed)}
    wrong = [
        n for n in addons + cores if not found.get(n, Path()).is_relative_to(expected)
    ]
    if wrong:
        sys.exit(f"Not taken from this repository: {', '.join(wrong)}")
    for name in addons + cores:
        print(f"    {name}: {found[name].relative_to(frontend)}")


def busy(port):
    for host in ("127.0.0.1", "::1"):
        try:
            with socket.create_connection((host, port), timeout=1):
                return True
        except OSError:
            pass
    return False


def wait_for(url, process=None, timeout=900):
    deadline = time.time() + timeout
    while time.time() < deadline:
        if process and process.poll() is not None:
            sys.exit(f"The server behind {url} stopped, see its output above.")
        try:
            request = urllib.request.Request(
                url, headers={"Accept": "application/json"}
            )
            urllib.request.urlopen(request, timeout=5)
            return
        except OSError:
            time.sleep(5)
    sys.exit(f"No answer from {url}")


class Servers:
    """Servers in their own process groups, all stopped at the end."""

    def __init__(self):
        self.processes = []

    def start(self, *command, cwd, **env):
        process = subprocess.Popen(
            command, cwd=cwd, start_new_session=True, env={**os.environ, **env}
        )
        self.processes.append(process)
        return process

    def stop(self, process):
        for sig in (signal.SIGTERM, signal.SIGKILL):
            try:
                os.killpg(process.pid, sig)
                process.wait(timeout=20)
            except ProcessLookupError:
                break
            except subprocess.TimeoutExpired:
                continue
        self.processes.remove(process)

    def __enter__(self):
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))
        return self

    def __exit__(self, *_):
        for process in list(self.processes):
            self.stop(process)


def require_free(*ports):
    taken = [str(port) for port in ports if busy(port)]
    if taken:
        sys.exit(f"Port {', '.join(taken)} is in use. Stop what listens there first.")


def has_target(folder, target):
    makefile = (folder / "Makefile").read_text()
    return re.search(rf"^{target}:", makefile, flags=re.MULTILINE) is not None


@contextlib.contextmanager
def solr(folder, target):
    """Run the block with Solr, if the distribution has `target` to start it."""
    if not has_target(folder, target):
        yield
        return
    require_free(*SOLR_PORTS)
    try:
        run("make", target, cwd=folder)
        wait_for(SOLR_URL)
        yield
    finally:
        # The containers are in a Compose project of the tool's own, so this
        # leaves those of a development setup of the distribution alone.
        compose = ["docker", "compose", "-f", "docker-compose-dev.yml"]
        for profile in ("solr", "dev"):
            compose += ["--profile", profile]
        run(*compose, "down", "--volumes", cwd=folder, check=False)


def run_shard(frontend, target, shard):
    """Run the Playwright command of a `make` target with `--shard`."""
    recipe = subprocess.run(
        ["make", "--no-print-directory", "-n", target],
        cwd=frontend,
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()
    if not re.fullmatch(r"pnpm exec playwright test [^\n;&|]*", recipe):
        sys.exit(f"Could not split {target}, it runs something else now:\n{recipe}")
    return run(*shlex.split(recipe), f"--shard={shard}", cwd=frontend, check=False)


def test(folder, shard=None):
    """Run the distribution's own browser tests, unchanged."""
    require_free(3000, 55001)
    frontend = folder / "frontend"
    with_deps = ["--with-deps"] if os.environ.get("CI") else []
    run("pnpm", "exec", "playwright", "install", *with_deps, "chromium", cwd=frontend)
    failed = []
    with solr(folder, "acceptance-solr-start"), Servers() as servers:
        backend = servers.start(
            "make", "-C", "backend", "acceptance-backend-start", cwd=folder
        )
        wait_for(BACKEND_URL, backend)
        # With `CI` set, as on GitHub, Volto's build fails on every warning, also
        # on those of the distribution.
        site = servers.start(
            "make", "acceptance-frontend-prod-start", cwd=frontend, CI="false"
        )
        wait_for(FRONTEND_URL, site)
        if shard:
            code = run_shard(frontend, "ci-acceptance-test", shard)
        else:
            code = run("make", "ci-acceptance-test", cwd=frontend, check=False)
        if code:
            failed.append("ci-acceptance-test")
        # The accessibility tests are few: only the first part runs them.
        if not shard or shard.startswith("1/"):
            # They need the backend with the example content.
            servers.stop(backend)
            backend = servers.start(
                "make", "-C", "backend", "acceptance-a11y-backend-start", cwd=folder
            )
            wait_for(BACKEND_URL, backend)
            if run("make", "ci-acceptance-a11y-test", cwd=frontend, check=False):
                failed.append("ci-acceptance-a11y-test")
    if failed:
        sys.exit(f"Failed: {', '.join(failed)}")


def start(folder):
    """Start the distribution to look at it, until Ctrl-C."""
    require_free(3000, 8080)
    with solr(folder, "solr-start"):
        run("make", "backend-create-site", cwd=folder)
        # Turn on the search in the new site.
        if has_target(folder, "solr-activate-and-reindex"):
            run("make", "solr-activate-and-reindex", cwd=folder)
        with Servers() as servers:
            servers.start("make", "backend-start", cwd=folder)
            site = servers.start("make", "frontend-start", cwd=folder)
            print(
                f"\n==> {FRONTEND_URL} (admin / admin), stop with Ctrl-C\n",
                flush=True,
            )
            try:
                site.wait()
            except KeyboardInterrupt:
                pass


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("command", choices=["prepare", "test", "start", "sync"])
    parser.add_argument("distribution", help="for example kitconcept-website")
    parser.add_argument("--ref", default="main", help="branch, tag or commit")
    parser.add_argument("--baseline", action="store_true", help="leave it unchanged")
    parser.add_argument("--shard", help="run one part of the tests, for example 1/3")
    args = parser.parse_args()
    if args.shard:
        part = re.fullmatch(r"([1-9]\d*)/([1-9]\d*)", args.shard)
        if args.command != "test" or not part or int(part[1]) > int(part[2]):
            parser.error("--shard is for `test`, as <part>/<parts>")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", args.distribution):
        parser.error("the distribution is the name of a kitconcept repository")
    suffix = "-baseline" if args.baseline else ""
    folder = CLONES / f"{args.distribution}{suffix}"
    # A Compose project for this clone only, whatever the distribution names it.
    name = re.sub(r"[^a-z0-9]+", "-", folder.name.lower())
    os.environ["COMPOSE_PROJECT_NAME"] = f"kitconcept-addons-{name}"

    if args.command == "sync":
        if args.baseline or not folder.exists():
            sys.exit("Nothing to update: run `start` or `prepare` first.")
        copy_packages(folder)
        run("pnpm", "--filter", "@kitconcept/*-core", "build", cwd=folder / "frontend")
        return

    clone(args.distribution, args.ref, folder)
    if not args.baseline:
        use_addons(folder)
    install(folder, addons=not args.baseline)
    if not args.baseline:
        check_sources(folder)
    if args.command == "test":
        test(folder, args.shard)
    elif args.command == "start":
        start(folder)


if __name__ == "__main__":
    main()
