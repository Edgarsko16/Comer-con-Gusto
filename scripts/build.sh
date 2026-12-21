#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

mode=${1:-strict}
case "$mode" in
  strict) ;;
  preview)
    if [ "${CONTEXT:-}" != "deploy-preview" ]; then
      echo "ERROR: la preparación de vista previa requiere el contexto deploy-preview." >&2
      exit 1
    fi
    ;;
  *) echo "ERROR: modo de compilación desconocido." >&2; exit 1 ;;
esac

rm -rf dist
mkdir dist
cp -R index.html style.css script.js robots.txt sitemap.xml images contacto sesiones-online aviso-legal privacidad _redirects dist/

if [ "$mode" = "preview" ]; then
  node scripts/preparar-preview.cjs
fi

if grep -rIlF '[PENDIENTE' dist; then
  echo "ERROR: la publicación requiere completar y revisar los datos pendientes." >&2
  exit 1
fi
