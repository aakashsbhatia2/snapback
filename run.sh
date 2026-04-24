#!/usr/bin/env bash
exec gjs -m "$(dirname "$0")/src/snapback.js" "$@"
