#!/usr/bin/env bash
set -e

/opt/wait-for-it.sh db:3306
yarn migration:run
yarn seed:run
yarn start:prod
