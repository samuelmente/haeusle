#!/bin/sh
set -eu

# Each new version needs all four checksums. Releases are only on ganigeorgiev.com
VERSION=0.43.3

cd "$(dirname "$0")/.."

case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) target=darwin_arm64 sum=e8adbd86a6cbd5893dab691979d7dd1884746b25a12666c90703f9fc3398271d ;;
  Darwin-x86_64) target=darwin_amd64 sum=e18ed6c8e8335feb5a0808fb0624e3e31cf7f11300832247f68247dd4c3ee9c8 ;;
  Linux-x86_64) target=linux_amd64 sum=9e34bd66faa6fbb972d17964f980a47947c1f1e8175edaecc9ad02845f07f607 ;;
  Linux-aarch64) target=linux_arm64 sum=003b7f6a7046bd6643df71cb9f467e452b64c0a57294ba84f71966e409a7e366 ;;
  *)
    echo "No PocketBase download for $(uname -s) $(uname -m)" >&2
    exit 1
    ;;
esac

if [ -x .pocketbase/pocketbase ] && [ "$(.pocketbase/pocketbase --version)" = "pocketbase version $VERSION" ]; then
  echo "PocketBase $VERSION is already installed"
  exit 0
fi

zip="pocketbase_${VERSION}_${target}.zip"
# PB_ZIP_DIR keeps the zip for later builds and reuses one already there
dir="${PB_ZIP_DIR:-}"
if [ -z "$dir" ]; then
  dir="$(mktemp -d)"
  trap 'rm -rf "$dir"' EXIT
fi
mkdir -p "$dir"

if [ ! -f "$dir/$zip" ]; then
  curl -fsSL --retry 5 --retry-all-errors --retry-delay 5 -o "$dir/$zip" "https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v$VERSION/$zip"
fi
# Pinned rather than fetched from the release, so a tampered release file fails
echo "$sum  $dir/$zip" | shasum -a 256 -c - >/dev/null

mkdir -p .pocketbase
unzip -oq "$dir/$zip" pocketbase -d .pocketbase
echo "Installed PocketBase $VERSION in .pocketbase"
