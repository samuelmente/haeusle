#!/bin/sh
set -eu

mode=start
if [ "${1:-}" = --confirm ]; then
  mode=confirm
  shift
fi
root=${1:-/pb}
data="$root/pb_data"
version=$(cat "$root/VERSION")
build=$(cat "$root/BUILD_ID")

valid_id() {
  case "$1" in
    ''|*[!0-9A-Za-z.+-]*) return 1 ;;
  esac
}
fail() { echo "$*" >&2; exit 1; }
valid_id "$build" && valid_id "$version" || fail 'Invalid image build or version'

write_marker() {
  marker_tmp=$(mktemp "$data/.marker.XXXXXX")
  if ! printf '%s\n' "$2" > "$marker_tmp" || ! sync "$marker_tmp" || ! mv -f "$marker_tmp" "$data/$1"; then
    rm -f "$marker_tmp"
    fail "Could not write $1 marker"
  fi
  sync "$data" || fail "Could not sync $1 marker directory"
}

# Confirm independently of the installed Compose file, which may have an older healthcheck.
if [ "$mode" = confirm ]; then
  for _ in $(seq 120); do
    if wget -T 2 -q -O /dev/null http://127.0.0.1:8090/api/health; then
      [ "$(cat "$data/build")" = "pending:$build" ] || fail 'Build changed before confirmation'
      sync -f "$data" || fail "Could not sync database before confirming build $build"
      write_marker build "ready:$build"
      exit 0
    fi
    sleep 2
  done
  fail "Build $build was not confirmed; the recovery point is retained"
fi

# Before any marker or copy, so a mount without these rights leaves pb_data as it was
probe=$(mktemp "$data/.probe.XXXXXX") ||
  fail "Could not create files in $data; root in the container must be able to write there, see Konfiguration in BETRIEB.md"
if ! chown pocketbase:pocketbase "$probe"; then
  rm -f "$probe"
  fail "Could not change owners in $data; it needs a local Linux filesystem that allows chown, see Konfiguration in BETRIEB.md"
fi
rm -f "$probe"

last=
state=
if [ -e "$data/version" ]; then last=$(cat "$data/version"); fi
if [ -e "$data/build" ]; then
  state=$(cat "$data/build")
  case "$state" in
    ready:*|pending:*) valid_id "${state#*:}" || fail 'Invalid previous build marker' ;;
    *) fail 'Invalid previous build marker' ;;
  esac
fi

case "$state" in
  pending:*)
    # A previous attempt may already have migrated the database.
    if [ -d "$data/before-update" ] && [ ! -f "$data/data.db" ]; then
      fail 'Missing data.db after an update attempt'
    fi
    # Any other build carries on from here, the before-update copy stays the recovery point
    if [ "$state" != "pending:$build" ]; then
      if cat "$data"/before-update/*/build 2>/dev/null | grep -qxF "ready:$build"; then
        fail "Build $build ran before the failed update; restore its before-update copy to go back"
      fi
      write_marker build "pending:$build"
      state="pending:$build"
    fi
    ;;
  "ready:$build")
    [ -f "$data/data.db" ] || fail 'Missing data.db for previously started build'
    ;;
  *)
    if [ -n "$last" ]; then valid_id "$last" || fail 'Invalid previous version marker'; fi
    # An existing database without a build marker is a legacy installation, not a fresh one.
    if [ -n "$state" ] || [ -n "$last" ] || [ -e "$data/data.db" ] || [ -e "$data/data.db-wal" ]; then
      source=${state#ready:}
      if [ -z "$source" ]; then source="legacy-${last:-unknown}"; fi
      backup="$data/before-update"
      mkdir -p "$backup"
      staging=$(mktemp -d "$backup/.pending.XXXXXX")
      trap 'rm -rf "$staging"' EXIT
      trap 'exit 1' HUP INT TERM
      # PocketBase is down, so data.db and its WAL match.
      for file in data.db data.db-wal; do
        if [ "$file" = data.db ] || [ -e "$data/$file" ]; then
          if ! cp -p "$data/$file" "$staging/" || ! cmp -s "$data/$file" "$staging/$file"; then
            fail "Could not copy $file before update"
          fi
        fi
      done
      if [ -n "$last" ]; then printf '%s\n' "$last" > "$staging/version"; fi
      if [ -n "$state" ]; then printf '%s\n' "$state" > "$staging/build"; fi
      # Publish to a new path before removing the previous copy.
      copy="$backup/$source-${staging##*.}"
      if [ -e "$copy" ] || ! mv "$staging" "$copy"; then
        fail 'Could not publish the before-update copy'
      fi
      # Flush the published copy before deleting the previous recovery point.
      sync -f "$backup" || fail 'Could not sync the before-update copy'
      for previous in "$backup"/* "$backup"/.pending.*; do
        if [ -e "$previous" ] && [ "$previous" != "$copy" ]; then rm -rf "$previous"; fi
      done
      trap - EXIT HUP INT TERM
    fi
    write_marker build "pending:$build"
    state="pending:$build"
    ;;
esac
write_marker version "$version"

# A fresh bind mount and pb_data from older images belong to root.
find "$data" ! -user pocketbase -exec chown -h pocketbase:pocketbase {} +

if [ "$state" = "pending:$build" ]; then
  su-exec pocketbase "$0" --confirm "$root" &
fi
exec su-exec pocketbase "$root/pocketbase" serve --http=0.0.0.0:8090 --dir="$data" \
  --migrationsDir="$root/pb_migrations" --hooksDir="$root/pb_hooks" --publicDir="$root/pb_public"
