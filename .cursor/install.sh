#!/usr/bin/env bash
# Idempotent Cloud Agent bootstrap for this repository.
#
# The repository currently has no application code or dependency manifests, so
# this script is a no-op until one of the supported manifests appears. It is
# written to stay correct as the project grows: each ecosystem is guarded by a
# manifest check, so re-running it never fails and never rewrites lockfiles.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

did_work=0

if [[ -f package.json ]]; then
  did_work=1
  echo "==> Node project detected; installing dependencies"
  if [[ -f package-lock.json ]]; then
    npm ci
  elif [[ -f pnpm-lock.yaml ]]; then
    corepack enable && corepack pnpm install --frozen-lockfile
  elif [[ -f yarn.lock ]]; then
    corepack enable && corepack yarn install --immutable
  else
    npm install
  fi
fi

if [[ -f requirements.txt ]]; then
  did_work=1
  echo "==> Python requirements.txt detected; installing dependencies"
  python3 -m pip install --user -r requirements.txt
fi

if [[ -f pyproject.toml ]]; then
  did_work=1
  echo "==> Python pyproject.toml detected; installing project"
  python3 -m pip install --user -e .
fi

if [[ -f go.mod ]]; then
  did_work=1
  echo "==> Go module detected; downloading dependencies"
  go mod download
fi

if [[ -f Cargo.toml ]]; then
  did_work=1
  echo "==> Rust crate detected; fetching dependencies"
  cargo fetch
fi

if [[ "$did_work" -eq 0 ]]; then
  echo "==> No dependency manifests found; nothing to install."
  echo "    Add a package.json, requirements.txt, pyproject.toml, go.mod, or"
  echo "    Cargo.toml and this script will bootstrap it automatically."
fi

echo "==> install.sh complete."
