#!/bin/bash
set -euo pipefail
test "$(uname -s)" = Darwin
arch=$(uname -m)
case "$arch" in arm64|x86_64) ;; *) exit 1;; esac
python3 -m pip install --only-binary=:all: pyinstaller==6.16.0 zstandard==0.26.0 protobuf==6.33.5
python3 -m PyInstaller --noconfirm --windowed --onedir --target-arch "$arch" \
  --name "AI Atlas" --osx-bundle-identifier org.aiatlas.local \
  --paths engine --hidden-import sources --collect-all zstandard \
  --add-data 'engine/frame.html:engine' --add-data 'render.js:.' \
  --add-data 'presets.js:.' --add-data 'assets:assets' --add-data 'LICENSE:.' mac_atlas.py
app='dist/AI Atlas.app'
lipo "$app/Contents/MacOS/AI Atlas" -verify_arch "$arch"
codesign --verify --deep --strict "$app"
python3 -I -B tests/portable_smoke.py dist
ditto -c -k --keepParent "$app" "AI-Atlas-$arch.zip"
shasum -a 256 "AI-Atlas-$arch.zip" > "AI-Atlas-$arch.sha256"
