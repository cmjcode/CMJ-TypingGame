#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Jungle Ketik — macOS Signed & Notarized DMG Build Script
# ==============================================================================
# Usage:
#   ./scripts/build-dmg.sh [options]
#
# Options:
#   --arch <arm64|x64|universal>  Target macOS architecture (default: native)
#   --out <dir>                   Output directory for final DMG (default: ./release)
#   --skip-checks                 Skip TypeScript/Svelte typecheck before build
#   --no-notarize                 Build & sign DMG, skip Apple notarization
#   --no-sign                     Build unsigned DMG (implies --no-notarize)
#   --open                        Reveal output DMG in Finder when done
#   -h, --help                    Show this help message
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
OUT_DIR="${ROOT_DIR}/release"
SKIP_CHECKS=false
DO_SIGN=true
DO_NOTARIZE=true
OPEN_FINDER=false

print_help() {
  sed -n '3,34p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

while [[ $# -gt 0 ]]; do
  case "$1" in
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

# Preflight: validate signing & notarization config (fail-closed before slow build)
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

# Read productName and version from src-tauri/tauri.conf.json
PRODUCT_NAME="$(node -e 'const c = require("./src-tauri/tauri.conf.json"); console.log(c.productName);')"
APP_VERSION="$(node -e 'const c = require("./src-tauri/tauri.conf.json"); console.log(c.version);')"
SAFE_NAME="$(echo "${PRODUCT_NAME}" | tr ' ' '-')"

echo "============================================================"
echo " Building DMG : ${PRODUCT_NAME} v${APP_VERSION}"
echo " Target       : ${RUST_TARGET} (${ARCH_LABEL})"
echo " Tauri CLI    : ${TAURI_CMD[*]} ($("${TAURI_CMD[@]}" --version))"
echo " Code Signing : $(if [[ "${DO_SIGN}" == true ]]; then echo "${APPLE_SIGNING_IDENTITY}"; else echo "disabled"; fi)"
echo " Notarization : ${NOTARY_AUTH_MODE}"
echo " Output Dir   : ${OUT_DIR}"
echo "============================================================"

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
cleanup() {
  rm -rf "${STAGING_DIR}"
}
trap cleanup EXIT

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

# 6. Checksum & summary
DMG_SIZE="$(du -sh "${FINAL_DMG}" | awk '{print $1}')"
DMG_SHA256="$(shasum -a 256 "${FINAL_DMG}" | awk '{print $1}')"
echo "${DMG_SHA256}  $(basename "${FINAL_DMG}")" > "${FINAL_DMG}.sha256"

echo ""
echo "============================================================"
echo " DMG Build Complete!"
echo " File       : ${FINAL_DMG}"
echo " Size       : ${DMG_SIZE}"
echo " SHA256     : ${DMG_SHA256}"
echo " Checksum   : ${FINAL_DMG}.sha256"
echo " Signed     : ${DO_SIGN}"
echo " Notarized  : ${DO_NOTARIZE}"
echo "============================================================"

if [[ "${OPEN_FINDER}" == true ]]; then
  open -R "${FINAL_DMG}"
fi
