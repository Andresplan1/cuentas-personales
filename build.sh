#!/usr/bin/env bash
# Genera bundle/ (2 archivos para copiar y pegar) a partir de src/
set -e
cd "$(dirname "$0")"
mkdir -p bundle

{
  echo "/**"
  echo " * =============================================================="
  echo " *  CUENTAS PERSONALES — archivo único generado desde src/"
  echo " *  NO edites este archivo a mano: edita src/ y corre  bash build.sh"
  echo " * =============================================================="
  echo " */"
  echo
  for f in src/0*.gs; do
    echo ""
    echo "// ==============================================================="
    echo "//  $(basename "$f")"
    echo "// ==============================================================="
    echo ""
    cat "$f"
    echo ""
  done
} > bundle/Codigo.gs

cp src/index.html bundle/index.html

echo "bundle/Codigo.gs   -> $(wc -l < bundle/Codigo.gs) líneas"
echo "bundle/index.html  -> $(wc -l < bundle/index.html) líneas"
