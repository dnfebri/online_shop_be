#!/usr/bin/env bash
set -e

/opt/wait-for-it.sh mysql:3306
yarn migration:run
yarn seed:run
yarn start:prod > /dev/null 2>&1 &
/opt/wait-for-it.sh maildev:1080
/opt/wait-for-it.sh localhost:8000
yarn lint
yarn test:e2e -- --runInBand
