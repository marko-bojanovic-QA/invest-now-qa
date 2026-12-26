#!/bin/bash
# Double-click this file in Finder to start the app. Close the window to stop it.
cd "$(dirname "$0")" || exit 1

if ! command -v npm >/dev/null; then
  echo "Node.js is missing. Install it from https://nodejs.org and try again."
  read -r -p "Press Enter to close."
  exit 1
fi

if [ ! -e node_modules/.bin/vite ] || [ ! -e node_modules/.bin/node ]; then
  echo "First start: installing packages. This takes a minute or two."
  npm run setup || { read -r -p "The installation failed. Press Enter to close."; exit 1; }
fi

npm start || read -r -p "The app stopped with an error. Press Enter to close."
