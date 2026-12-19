#!/usr/bin/env bash
# Läuft in WSL/Linux/macOS im Ordner ios/ . Legt das xtool-Projekt an und kopiert Code + Web-Dateien hinein.
set -e
cd "$(dirname "$0")"
command -v xtool >/dev/null || { echo "xtool fehlt (siehe README.md)"; exit 1; }
[ -d DeutschBuddy ] || xtool new DeutschBuddy
SRC=DeutschBuddy/Sources/DeutschBuddy
rm -f "$SRC"/*.swift
cp overlay/*.swift "$SRC"/
rm -rf "$SRC/web" && mkdir -p "$SRC/web"
cp ../index.html ../*.js ../*.woff2 ../*.png ../manifest.webmanifest "$SRC/web/"
if ! grep -q 'resources' DeutschBuddy/Package.swift; then
  echo
  echo "ACHTUNG: In DeutschBuddy/Package.swift beim Target DeutschBuddy muss"
  echo '    resources: [.copy("web")]'
  echo "ergänzt werden (siehe README.md, Schritt 6). Danach: cd DeutschBuddy && xtool dev"
else
  echo "Fertig. Jetzt: cd DeutschBuddy && xtool dev"
fi
