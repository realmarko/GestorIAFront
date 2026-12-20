#!/usr/bin/env bash
set -euo pipefail

SITE_URL="$1"

check_route() {
  local path="$1"
  local url="${SITE_URL}${path}"
  local body
  body=$(curl -sf "$url")
  if ! echo "$body" | grep -qi "<app-root"; then
    echo "FALLO: $url no devolvió el shell de la app (<app-root ausente)."
    exit 1
  fi
  echo "OK: $url"
}

# Ruta raíz
check_route "/"

# Ruta profunda: confirma que el error-response de CloudFront (403/404 -> index.html)
# funciona para el ruteo client-side de Angular, no solo la raíz.
check_route "/mapa"

echo "Smoke test OK."
