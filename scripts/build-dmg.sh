#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# CMJ-TypingGame — macOS Signed, Notarized & GitHub-Released DMG Build Script
# ==============================================================================
# Usage:
#   ./scripts/build-dmg.sh [options]
#
# Options:
#   --bump <patch|minor|major|none> Version bump level (default: patch)
#   --no-bump                       Alias for --bump none
#   --arch <arm64|x64|universal>    Target macOS architecture (default: native)
#   --out <dir>                     Output directory for final DMG (default: ./release)
#   --skip-checks                   Skip TypeScript/Svelte typecheck before build
#   --no-notarize                   Build & sign DMG, skip Apple notarization
#   --no-sign                       Build unsigned DMG (implies --no-notarize)
#   --no-publish                    Skip git commit/tag/push and GitHub Release upload
#   --draft                         Create GitHub Release as a draft
#   --open                          Reveal output DMG in Finder when done
#   -h, --help                      Show this help message
#
# Configuration (.env in project root — never commit .env):
#   APPLE_SIGNING_IDENTITY="Developer ID Application: ... (TEAMID)"
#
#   Notarization auth (choose ONE):
#     1) Keychain profile (recommended):
#        APPLE_NOTARY_PROFILE="notary-profile-name"
#     2) Apple ID + App-Specific Password:
#        APPLE_ID="you@example.com"
#        APPLE_PASSWORD="xxxx-xxxx-xxxx-xxxx"
#        APPLE_TEAM_ID="TEAMID"
#     3) App Store Connect API Key:
#        APPLE_API_KEY="/path/to/AuthKey_XXXXXX.p8"
#        APPLE_API_KEY_ID="XXXXXX"
#        APPLE_API_ISSUER="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
#
#   In-app updates (notarized builds only):
#     TAURI_SIGNING_PRIVATE_KEY_PATH  (default: ~/.tauri/cmj-typinggame-updater.key)
#     TAURI_SIGNING_PRIVATE_KEY_PASSWORD  (default: empty)
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${ROOT_DIR}"

# Default options
NATIVE_ARCH="$(uname -m)"
if [[ "${NATIVE_ARCH}" == "arm64" ]]; then
  ARCH="arm64"
else
  ARCH="x64"
fi
BUMP_TYPE="patch"
OUT_DIR="${ROOT_DIR}/release"
SKIP_CHECKS=false
DO_SIGN=true
DO_NOTARIZE=true
DO_PUBLISH=true
IS_DRAFT=false
OPEN_FINDER=false

print_help() {
  sed -n '3,42p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --bump)
      BUMP_TYPE="${2:-}"
      shift 2
      ;;
    --no-bump)
      BUMP_TYPE="none"
      shift
      ;;
    --arch)
      ARCH="${2:-}"
      shift 2
      ;;
    --out)
      OUT_DIR="${2:-}"
      shift 2
      ;;
    --skip-checks)
      SKIP_CHECKS=true
      shift
      ;;
    --no-notarize)
      DO_NOTARIZE=false
      shift
      ;;
    --no-sign)
      DO_SIGN=false
      DO_NOTARIZE=false
      shift
      ;;
    --no-publish)
      DO_PUBLISH=false
      shift
      ;;
    --draft)
      IS_DRAFT=true
      shift
      ;;
    --open)
      OPEN_FINDER=true
      shift
      ;;
    -h|--help)
      print_help
      exit 0
      ;;
    *)
      echo "Error: Unknown option '$1'" >&2
      echo "Run '$0 --help' for usage." >&2
      exit 1
      ;;
  esac
done

# Validate bump type
case "${BUMP_TYPE}" in
  patch|minor|major|none) ;;
  *)
    echo "Error: Unsupported --bump '${BUMP_TYPE}'. Use: patch, minor, major, or none." >&2
    exit 1
    ;;
esac

# Ensure macOS
if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "Error: Building a .dmg requires macOS (Darwin)." >&2
  exit 1
fi

# Map arch to Rust/Tauri target triple
case "${ARCH}" in
  arm64|aarch64)
    RUST_TARGET="aarch64-apple-darwin"
    REQUIRED_TARGETS=("aarch64-apple-darwin")
    ARCH_LABEL="arm64"
    ;;
  x64|x86_64|intel)
    RUST_TARGET="x86_64-apple-darwin"
    REQUIRED_TARGETS=("x86_64-apple-darwin")
    ARCH_LABEL="x64"
    ;;
  universal)
    RUST_TARGET="universal-apple-darwin"
    REQUIRED_TARGETS=("aarch64-apple-darwin" "x86_64-apple-darwin")
    ARCH_LABEL="universal"
    ;;
  *)
    echo "Error: Unsupported --arch '${ARCH}'. Use: arm64, x64, or universal." >&2
    exit 1
    ;;
esac

# Load .env if present
if [[ -f "${ROOT_DIR}/.env" ]]; then
  echo "==> Loading environment variables from .env"
  set -a
  # shellcheck disable=SC1091
  source "${ROOT_DIR}/.env"
  set +a
fi

# Check base prerequisites
for cmd in node npm cargo hdiutil shasum; do
  if ! command -v "${cmd}" >/dev/null 2>&1; then
    echo "Error: Required command '${cmd}' not found in PATH." >&2
    exit 1
  fi
done

if cargo tauri --version >/dev/null 2>&1; then
  TAURI_CMD=(cargo tauri)
elif npx --no-install tauri --version >/dev/null 2>&1; then
  TAURI_CMD=(npx tauri)
else
  echo "Error: Tauri CLI not found. Install it with 'cargo install tauri-cli' or 'npm i -D @tauri-apps/cli'." >&2
  exit 1
fi

# Preflight: validate signing, notarization, and GitHub publish config (fail-closed)
NOTARY_ARGS=()
NOTARY_AUTH_MODE="disabled"

if [[ "${DO_SIGN}" == true ]]; then
  if ! command -v codesign >/dev/null 2>&1; then
    echo "Error: 'codesign' not found." >&2
    exit 1
  fi

  if [[ -z "${APPLE_SIGNING_IDENTITY:-}" ]]; then
    echo "Error: APPLE_SIGNING_IDENTITY is not set." >&2
    echo "Set it in .env (see .env.example) or run with --no-sign for an unsigned local build." >&2
    exit 1
  fi

  if ! security find-identity -v -p codesigning | grep -Fq "${APPLE_SIGNING_IDENTITY}"; then
    echo "Error: Signing identity not found in Keychain: ${APPLE_SIGNING_IDENTITY}" >&2
    echo "Available identities:" >&2
    security find-identity -v -p codesigning >&2
    exit 1
  fi
fi

if [[ "${DO_NOTARIZE}" == true ]]; then
  if ! xcrun notarytool --version >/dev/null 2>&1; then
    echo "Error: 'xcrun notarytool' not available. Install Xcode Command Line Tools." >&2
    exit 1
  fi

  if [[ -n "${APPLE_NOTARY_PROFILE:-}" ]]; then
    NOTARY_AUTH_MODE="keychain-profile (${APPLE_NOTARY_PROFILE})"
    NOTARY_ARGS=(--keychain-profile "${APPLE_NOTARY_PROFILE}")
  elif [[ -n "${APPLE_ID:-}" && -n "${APPLE_PASSWORD:-}" && -n "${APPLE_TEAM_ID:-}" ]]; then
    NOTARY_AUTH_MODE="apple-id (${APPLE_ID})"
    NOTARY_ARGS=(--apple-id "${APPLE_ID}" --password "${APPLE_PASSWORD}" --team-id "${APPLE_TEAM_ID}")
  elif [[ -n "${APPLE_API_KEY:-}" && -n "${APPLE_API_KEY_ID:-}" && -n "${APPLE_API_ISSUER:-}" ]]; then
    if [[ ! -f "${APPLE_API_KEY}" ]]; then
      echo "Error: APPLE_API_KEY file not found: ${APPLE_API_KEY}" >&2
      exit 1
    fi
    NOTARY_AUTH_MODE="api-key (${APPLE_API_KEY_ID})"
    NOTARY_ARGS=(--key "${APPLE_API_KEY}" --key-id "${APPLE_API_KEY_ID}" --issuer "${APPLE_API_ISSUER}")
  else
    echo "Error: Notarization credentials are not configured." >&2
    echo "Configure one of the following in .env (see .env.example):" >&2
    echo "  1) APPLE_NOTARY_PROFILE" >&2
    echo "  2) APPLE_ID + APPLE_PASSWORD + APPLE_TEAM_ID" >&2
    echo "  3) APPLE_API_KEY + APPLE_API_KEY_ID + APPLE_API_ISSUER" >&2
    echo "Or pass --no-notarize / --no-sign for local testing." >&2
    exit 1
  fi
fi

# In-app update artifacts are only made from notarized builds, so installed apps
# can never be replaced by one that Gatekeeper would refuse.
DO_UPDATER="${DO_NOTARIZE}"
UPDATER_KEY="${TAURI_SIGNING_PRIVATE_KEY_PATH:-${HOME}/.tauri/cmj-typinggame-updater.key}"
if [[ "${DO_UPDATER}" == true && ! -f "${UPDATER_KEY}" ]]; then
  echo "Error: Updater signing key not found: ${UPDATER_KEY}" >&2
  echo "Restore it from backup or set TAURI_SIGNING_PRIVATE_KEY_PATH in .env." >&2
  echo "Do not generate a new one: installed apps only accept updates signed with the original key." >&2
  exit 1
fi
if [[ "${DO_UPDATER}" == false && "${DO_PUBLISH}" == true ]]; then
  echo "Warning: build is not notarized; this release will not be offered as an in-app update." >&2
fi

if [[ "${DO_PUBLISH}" == true ]]; then
  for cmd in git gh; do
    if ! command -v "${cmd}" >/dev/null 2>&1; then
      echo "Error: Required command '${cmd}' not found for GitHub Release publishing." >&2
      exit 1
    fi
  done

  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "Error: Not inside a git repository. Use --no-publish to skip GitHub Release." >&2
    exit 1
  fi

  if ! git remote get-url origin >/dev/null 2>&1; then
    echo "Error: Git remote 'origin' is not configured. Use --no-publish to skip GitHub Release." >&2
    exit 1
  fi

  if ! gh auth status >/dev/null 2>&1; then
    echo "Error: GitHub CLI is not authenticated. Run 'gh auth login' or pass --no-publish." >&2
    exit 1
  fi
fi

# Verify Rust targets are installed
if command -v rustup >/dev/null 2>&1; then
  INSTALLED_TARGETS="$(rustup target list --installed)"
  for target in "${REQUIRED_TARGETS[@]}"; do
    if ! grep -qx "${target}" <<< "${INSTALLED_TARGETS}"; then
      echo "==> Installing missing Rust target: ${target}"
      rustup target add "${target}"
    fi
  done
fi

# Read productName and current version
PRODUCT_NAME="$(node -e 'const c = require("./src-tauri/tauri.conf.json"); console.log(c.productName);')"
PREV_VERSION="$(node -e 'const c = require("./src-tauri/tauri.conf.json"); console.log(c.version);')"
SAFE_NAME="$(echo "${PRODUCT_NAME}" | tr ' ' '-')"

# Compute next version
if [[ "${BUMP_TYPE}" == "none" ]]; then
  APP_VERSION="${PREV_VERSION}"
else
  APP_VERSION="$(node -e '
    const [major, minor, patch] = process.argv[1].split(".").map(Number);
    if ([major, minor, patch].some(Number.isNaN)) {
      console.error("Invalid semver:", process.argv[1]);
      process.exit(1);
    }
    const bump = process.argv[2];
    if (bump === "major") console.log(`${major + 1}.0.0`);
    else if (bump === "minor") console.log(`${major}.${minor + 1}.0`);
    else console.log(`${major}.${minor}.${patch + 1}`);
  ' "${PREV_VERSION}" "${BUMP_TYPE}")"
fi

TAG_NAME="v${APP_VERSION}"

# Ensure tag doesn't already exist when bumping & publishing
if [[ "${DO_PUBLISH}" == true && "${BUMP_TYPE}" != "none" ]]; then
  if git rev-parse "${TAG_NAME}" >/dev/null 2>&1; then
    echo "Error: Git tag '${TAG_NAME}' already exists locally." >&2
    exit 1
  fi
  if git ls-remote --tags origin "refs/tags/${TAG_NAME}" | grep -q "${TAG_NAME}"; then
    echo "Error: Git tag '${TAG_NAME}' already exists on origin." >&2
    exit 1
  fi
fi

# Helper to sync version across package.json, src-tauri/tauri.conf.json, and src-tauri/Cargo.toml
set_project_version() {
  local ver="$1"
  node -e '
    const fs = require("fs");
    const ver = process.argv[1];

    for (const file of ["package.json", "src-tauri/tauri.conf.json"]) {
      const content = fs.readFileSync(file, "utf8");
      const updated = content.replace(/"version":\s*"[^"]+"/, `"version": "${ver}"`);
      fs.writeFileSync(file, updated, "utf8");
    }

    const cargoFile = "src-tauri/Cargo.toml";
    const cargo = fs.readFileSync(cargoFile, "utf8");
    const updatedCargo = cargo.replace(
      /(\[package\][\s\S]*?^version\s*=\s*")[^"]+(")/m,
      `$1${ver}$2`
    );
    fs.writeFileSync(cargoFile, updatedCargo, "utf8");
  ' "${ver}"
}

VERSION_BUMPED=false
VERSION_COMMITTED=false
STAGING_DIR=""

cleanup() {
  local exit_code=$?
  if [[ -n "${STAGING_DIR}" && -d "${STAGING_DIR}" ]]; then
    rm -rf "${STAGING_DIR}"
  fi
  # Roll back version bump if build/signing/notarization failed before commit
  if [[ ${exit_code} -ne 0 && "${VERSION_BUMPED}" == true && "${VERSION_COMMITTED}" == false ]]; then
    echo "==> Build failed; rolling back version bump (${APP_VERSION} -> ${PREV_VERSION})..." >&2
    set_project_version "${PREV_VERSION}"
  fi
}
trap cleanup EXIT

echo "============================================================"
echo " Building DMG   : ${PRODUCT_NAME}"
echo " Version        : ${PREV_VERSION} -> ${APP_VERSION} (bump: ${BUMP_TYPE})"
echo " Target         : ${RUST_TARGET} (${ARCH_LABEL})"
echo " Tauri CLI      : ${TAURI_CMD[*]} ($("${TAURI_CMD[@]}" --version))"
echo " Code Signing   : $(if [[ "${DO_SIGN}" == true ]]; then echo "${APPLE_SIGNING_IDENTITY}"; else echo "disabled"; fi)"
echo " Notarization   : ${NOTARY_AUTH_MODE}"
echo " In-app Update  : $(if [[ "${DO_UPDATER}" == true ]]; then echo "enabled"; else echo "disabled"; fi)"
echo " GitHub Release : $(if [[ "${DO_PUBLISH}" == true ]]; then echo "enabled (${TAG_NAME}$(if [[ "${IS_DRAFT}" == true ]]; then echo ", draft"; fi))"; else echo "disabled"; fi)"
echo " Output Dir     : ${OUT_DIR}"
echo "============================================================"

# Apply version bump across all manifests
if [[ "${BUMP_TYPE}" != "none" ]]; then
  echo "==> Bumping version to ${APP_VERSION} (package.json, tauri.conf.json, Cargo.toml)..."
  set_project_version "${APP_VERSION}"
  VERSION_BUMPED=true
fi

# Install npm dependencies if missing
if [[ ! -d "${ROOT_DIR}/node_modules" ]]; then
  echo "==> Installing npm dependencies..."
  npm ci 2>/dev/null || npm install
fi

# Optional pre-build check
if [[ "${SKIP_CHECKS}" == false ]]; then
  echo "==> Running typecheck (npm run check)..."
  npm run check
fi

# 1. Build .app bundle via Tauri (unset Apple env vars so Tauri does not double-sign/notarize)
echo "==> Building macOS .app bundle with Tauri..."
env \
  -u APPLE_SIGNING_IDENTITY \
  -u APPLE_ID \
  -u APPLE_PASSWORD \
  -u APPLE_TEAM_ID \
  -u APPLE_API_KEY \
  -u APPLE_API_ISSUER \
  -u APPLE_CERTIFICATE \
  -u APPLE_CERTIFICATE_PASSWORD \
  "${TAURI_CMD[@]}" build --target "${RUST_TARGET}" --bundles app

BUNDLE_DIR="${ROOT_DIR}/src-tauri/target/${RUST_TARGET}/release/bundle"
APP_PATH="${BUNDLE_DIR}/macos/${PRODUCT_NAME}.app"

if [[ ! -d "${APP_PATH}" ]]; then
  echo "Error: Built .app bundle not found at ${APP_PATH}" >&2
  exit 1
fi

# 2. Sequential codesigning with hardened runtime (inside-out)
if [[ "${DO_SIGN}" == true ]]; then
  echo "==> Signing nested binaries/frameworks (hardened runtime + timestamp)..."
  while IFS= read -r -d '' item; do
    codesign --force --options runtime --timestamp --sign "${APPLE_SIGNING_IDENTITY}" "${item}"
  done < <(find "${APP_PATH}/Contents" -type f \( -name "*.dylib" -o -name "*.so" -o -perm -111 \) ! -path "${APP_PATH}/Contents/MacOS/*" -print0 2>/dev/null || true)

  echo "==> Signing app bundle: ${APP_PATH}"
  codesign --force --options runtime --timestamp --sign "${APPLE_SIGNING_IDENTITY}" "${APP_PATH}"

  echo "==> Verifying .app signature..."
  codesign --verify --deep --strict --verbose=2 "${APP_PATH}"
fi

# 3. Package .dmg via hdiutil
mkdir -p "${OUT_DIR}"
FINAL_DMG="${OUT_DIR}/${SAFE_NAME}_${APP_VERSION}_${ARCH_LABEL}.dmg"

echo "==> Packaging DMG with hdiutil..."
STAGING_DIR="$(mktemp -d)"

cp -R "${APP_PATH}" "${STAGING_DIR}/"
ln -s /Applications "${STAGING_DIR}/Applications"

rm -f "${FINAL_DMG}" "${FINAL_DMG}.sha256"
hdiutil create \
  -volname "${PRODUCT_NAME}" \
  -srcfolder "${STAGING_DIR}" \
  -ov \
  -format UDZO \
  "${FINAL_DMG}"

# 4. Codesign .dmg
if [[ "${DO_SIGN}" == true ]]; then
  echo "==> Signing DMG..."
  codesign --force --timestamp --sign "${APPLE_SIGNING_IDENTITY}" "${FINAL_DMG}"
  codesign --verify --verbose=2 "${FINAL_DMG}"
fi

# 5. Notarize, staple, and verify Gatekeeper
if [[ "${DO_NOTARIZE}" == true ]]; then
  echo "==> Submitting DMG to Apple Notarization service (this may take a few minutes)..."
  NOTARY_JSON="$(xcrun notarytool submit "${FINAL_DMG}" "${NOTARY_ARGS[@]}" --wait --output-format json || true)"
  echo "${NOTARY_JSON}"

  NOTARY_STATUS="$(node -e '
    try {
      const data = JSON.parse(process.argv[1]);
      console.log(data.status || "Unknown");
    } catch {
      console.log("ParseError");
    }
  ' "${NOTARY_JSON}")"

  SUBMISSION_ID="$(node -e '
    try {
      const data = JSON.parse(process.argv[1]);
      console.log(data.id || "");
    } catch {
      console.log("");
    }
  ' "${NOTARY_JSON}")"

  if [[ "${NOTARY_STATUS}" != "Accepted" ]]; then
    echo "Error: Notarization failed with status '${NOTARY_STATUS}'." >&2
    if [[ -n "${SUBMISSION_ID}" ]]; then
      echo "==> Fetching notarization log for submission ${SUBMISSION_ID}..." >&2
      xcrun notarytool log "${SUBMISSION_ID}" "${NOTARY_ARGS[@]}" >&2 || true
    fi
    exit 1
  fi

  echo "==> Stapling notarization ticket to DMG..."
  xcrun stapler staple "${FINAL_DMG}"

  echo "==> Validating stapled ticket..."
  xcrun stapler validate "${FINAL_DMG}"

  echo "==> Verifying Gatekeeper assessment..."
  spctl -a -t open --context context:primary-signature -v "${FINAL_DMG}"
fi

# 6. Checksum
DMG_SIZE="$(du -sh "${FINAL_DMG}" | awk '{print $1}')"
DMG_SHA256="$(shasum -a 256 "${FINAL_DMG}" | awk '{print $1}')"
echo "${DMG_SHA256}  $(basename "${FINAL_DMG}")" > "${FINAL_DMG}.sha256"

# 7. In-app update archive (signed) and latest.json manifest
RELEASE_ASSETS=("${FINAL_DMG}" "${FINAL_DMG}.sha256")
if [[ "${DO_UPDATER}" == true ]]; then
  echo "==> Stapling notarization ticket to .app for the in-app update..."
  xcrun stapler staple "${APP_PATH}"

  UPDATE_ARCHIVE="${OUT_DIR}/${SAFE_NAME}_${APP_VERSION}_${ARCH_LABEL}.app.tar.gz"
  UPDATE_MANIFEST="${OUT_DIR}/latest.json"

  echo "==> Packaging and signing in-app update archive..."
  rm -f "${UPDATE_ARCHIVE}" "${UPDATE_ARCHIVE}.sig"
  # COPYFILE_DISABLE keeps AppleDouble (._*) files out; they would break the code signature
  COPYFILE_DISABLE=1 tar -czf "${UPDATE_ARCHIVE}" -C "$(dirname "${APP_PATH}")" "$(basename "${APP_PATH}")"
  env -u TAURI_SIGNING_PRIVATE_KEY -u TAURI_SIGNING_PRIVATE_KEY_PATH \
    TAURI_SIGNING_PRIVATE_KEY_PASSWORD="${TAURI_SIGNING_PRIVATE_KEY_PASSWORD:-}" \
    "${TAURI_CMD[@]}" signer sign --private-key-path "${UPDATER_KEY}" \
    --app-version "${APP_VERSION}" "${UPDATE_ARCHIVE}" >/dev/null

  MANIFEST_ARGS=(
    --version "${APP_VERSION}"
    --arch "${ARCH_LABEL}"
    --archive "${UPDATE_ARCHIVE}"
    --out "${UPDATE_MANIFEST}"
  )
  if [[ "${DO_PUBLISH}" == true ]]; then
    REPO_URL="$(gh repo view --json url -q .url)"
    # Keep the other architecture if this version was already released for it
    PREV_DIR="${STAGING_DIR}/previous"
    if gh release download "${TAG_NAME}" --pattern latest.json --dir "${PREV_DIR}" >/dev/null 2>&1; then
      MANIFEST_ARGS+=(--previous "${PREV_DIR}/latest.json")
    fi
  else
    REPO_URL="https://github.com/cmjcode/CMJ-TypingGame"
  fi
  MANIFEST_ARGS+=(--url "${REPO_URL}/releases/download/${TAG_NAME}/$(basename "${UPDATE_ARCHIVE}")")
  node "${SCRIPT_DIR}/updater-manifest.mjs" "${MANIFEST_ARGS[@]}"
  RELEASE_ASSETS+=("${UPDATE_ARCHIVE}" "${UPDATE_MANIFEST}") # manifest last: it points at the archive
fi

# 8. Commit version bump, tag, push, and publish GitHub Release
RELEASE_URL=""
if [[ "${DO_PUBLISH}" == true ]]; then
  if [[ "${VERSION_BUMPED}" == true ]]; then
    echo "==> Committing version bump (${TAG_NAME})..."
    git add package.json src-tauri/tauri.conf.json src-tauri/Cargo.toml
    if git diff --name-only -- src-tauri/Cargo.lock | grep -q "src-tauri/Cargo.lock"; then
      git add src-tauri/Cargo.lock
    fi
    git commit -m "chore(release): ${TAG_NAME}"
    VERSION_COMMITTED=true
  fi

  if ! git rev-parse "${TAG_NAME}" >/dev/null 2>&1; then
    echo "==> Creating git tag ${TAG_NAME}..."
    git tag -a "${TAG_NAME}" -m "${PRODUCT_NAME} ${TAG_NAME}"
  fi

  echo "==> Pushing commit and tag ${TAG_NAME} to origin..."
  git push origin HEAD
  git push origin "${TAG_NAME}"

  if gh release view "${TAG_NAME}" >/dev/null 2>&1; then
    echo "==> Uploading DMG assets to existing GitHub Release ${TAG_NAME}..."
    gh release upload "${TAG_NAME}" "${RELEASE_ASSETS[@]}" --clobber
  else
    echo "==> Creating GitHub Release ${TAG_NAME} and uploading DMG..."
    GH_RELEASE_ARGS=(
      release create "${TAG_NAME}"
      "${RELEASE_ASSETS[@]}"
      --title "${PRODUCT_NAME} ${TAG_NAME}"
      --generate-notes
    )
    if [[ "${IS_DRAFT}" == true ]]; then
      GH_RELEASE_ARGS+=(--draft)
    fi
    gh "${GH_RELEASE_ARGS[@]}"
  fi

  RELEASE_URL="$(gh release view "${TAG_NAME}" --json url -q .url 2>/dev/null || true)"
else
  # If user skipped publish, keep the bumped version on disk
  VERSION_COMMITTED=true
fi

echo ""
echo "============================================================"
echo " DMG Build Complete!"
echo " Version    : ${APP_VERSION} (${TAG_NAME})"
echo " File       : ${FINAL_DMG}"
echo " Size       : ${DMG_SIZE}"
echo " SHA256     : ${DMG_SHA256}"
echo " Checksum   : ${FINAL_DMG}.sha256"
echo " Signed     : ${DO_SIGN}"
echo " Notarized  : ${DO_NOTARIZE}"
if [[ "${DO_UPDATER}" == true ]]; then
echo " Update     : ${UPDATE_ARCHIVE}"
fi
if [[ -n "${RELEASE_URL}" ]]; then
echo " Release    : ${RELEASE_URL}"
fi
echo "============================================================"

if [[ "${OPEN_FINDER}" == true ]]; then
  open -R "${FINAL_DMG}"
fi
