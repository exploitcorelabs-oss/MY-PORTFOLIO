#!/usr/bin/env bash
# Applies the migrations and seed to a throwaway local PostgreSQL and checks the access rules.
set -euo pipefail
cd "$(dirname "$0")/.."
bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
bin="${bin:-$(dirname "$(command -v postgres)")}"
work="$(mktemp -d)"
as() { if [ "$(id -u)" = 0 ]; then chown -R postgres "$work"; su postgres -c "$1"; else bash -c "$1"; fi; }
trap 'as "$bin/pg_ctl -D $work/data -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$work"' EXIT
as "$bin/initdb -D $work/data -U postgres -A trust" >/dev/null
as "$bin/pg_ctl -D $work/data -w -o '-k $work -c listen_addresses=' -l $work/log start" >/dev/null
run() { psql -h "$work" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
run -f tests/stub.sql
for file in migrations/*.sql; do run -f "$file"; done
run -f seed.sql
run -f seed.sql
run -t -f tests/access.sql 2>&1 | grep -v '^\s*$' | sed 's/^psql:[^ ]* NOTICE: *//'
run -f sample-projects.sql
echo "Database checks passed."
