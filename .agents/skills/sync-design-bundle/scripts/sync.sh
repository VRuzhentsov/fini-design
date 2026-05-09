#!/usr/bin/env bash
# Sync the Fini design bundle from a local gzipped-tar file into the repo root.
# Replaces only chats/, project/, README.md. Preserves all other repo content.
#
# Single argument: path to a tarball that the agent (or user) has already downloaded.
# The skill's primary upstream is Claude Code's WebFetch tool, which authenticates
# implicitly to api.anthropic.com and saves the body to ~/.claude/projects/.../tool-results/webfetch-*.bin.
# Pass that path here. See SKILL.md.

set -euo pipefail

if [[ $# -ne 1 || -z "${1:-}" ]]; then
  echo "usage: $0 <tarball-path>" >&2
  echo "       expects a gzipped tar of the Fini design bundle" >&2
  echo "       see .agents/skills/sync-design-bundle/SKILL.md for how to obtain it" >&2
  exit 2
fi

input="$1"
if [[ ! -f "$input" ]]; then
  echo "error: not a regular file: $input" >&2
  exit 2
fi

# Resolve repo root: walk up from script dir until we find .git
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$script_dir"
while [[ "$repo_root" != "/" && ! -e "$repo_root/.git" ]]; do
  repo_root="$(dirname "$repo_root")"
done
if [[ "$repo_root" == "/" ]]; then
  echo "error: could not locate repo root (no .git found above $script_dir)" >&2
  exit 1
fi

tgz="/var/tmp/fini-design-bundle.tgz"
staging="/var/tmp/fini-design-staging"

echo "==> using tarball: $input"
cp -f "$input" "$tgz"

if ! tar -tzf "$tgz" >/dev/null 2>&1; then
  echo "error: input is not a valid gzipped tar archive" >&2
  echo "       cached at $tgz for inspection" >&2
  exit 3
fi

# Determine top-level entries; require exactly one top-level directory
top_entries="$(tar -tzf "$tgz" | awk -F/ '{print $1}' | sort -u)"
top_count="$(printf '%s\n' "$top_entries" | grep -c .)"
if [[ "$top_count" -ne 1 ]]; then
  echo "error: tarball has $top_count top-level entries, expected 1" >&2
  printf '%s\n' "$top_entries" >&2
  exit 4
fi
top_dir="$top_entries"

echo "==> extracting to $staging (top-level: $top_dir)"
rm -rf "$staging"
mkdir -p "$staging"
tar -xzf "$tgz" -C "$staging"

src="$staging/$top_dir"
if [[ ! -d "$src" ]]; then
  echo "error: expected directory $src after extraction" >&2
  exit 5
fi

# Validate expected payload shape
for required in chats project README.md; do
  if [[ ! -e "$src/$required" ]]; then
    echo "error: tarball missing expected entry: $top_dir/$required" >&2
    exit 6
  fi
done

# Refuse if the tarball brings unexpected top-level siblings
unexpected="$(find "$src" -mindepth 1 -maxdepth 1 -printf '%f\n' \
  | grep -vxE 'chats|project|README\.md' || true)"
if [[ -n "$unexpected" ]]; then
  echo "error: tarball has unexpected top-level entries (would not be synced):" >&2
  printf '  %s\n' $unexpected >&2
  echo "       update the skill if these should now be in scope" >&2
  exit 7
fi

echo "==> swapping bundle paths in $repo_root"
cd "$repo_root"
rm -rf chats project README.md
mv "$src/chats" "$src/project" "$src/README.md" ./

echo "==> done. git status --short:"
git status --short
