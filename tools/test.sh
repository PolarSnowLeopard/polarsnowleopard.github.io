#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
JEKYLL_ENV=production bundle exec jekyll build "$@"
bundle exec ruby tests/check_site.rb
