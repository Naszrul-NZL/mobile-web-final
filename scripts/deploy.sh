#!/usr/bin/env bash
# Puts backend/ on the live server. Run it on the server, over SSH:
#   bash <(curl -fsSL https://raw.githubusercontent.com/Naszrul-NZL/mobile-web-final/main/scripts/deploy.sh)
# First run: asks for the database details, imports the tables and writes config.php.
# Later runs: only update the code. config.php, uploads, sessions and the database stay as they are.
set -euo pipefail

BRANCH="${1:-main}"
SITE="$HOME/www/campusfix"
URL="${SITE_URL:-https://$USER.alwaysdata.net/campusfix}"

[ -d "$HOME/www" ] || { echo "No www folder here. Run this on the server."; exit 1; }

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
echo "Downloading $BRANCH from GitHub..."
curl -fsSL "https://github.com/Naszrul-NZL/mobile-web-final/archive/refs/heads/$BRANCH.tar.gz" \
  | tar xz -C "$TMP" --strip-components=1

if [ ! -f "$SITE/backend/config.php" ]; then
  echo "First install. Press Enter to accept a value in [brackets]."
  read -rp "Database host [mysql-$USER.alwaysdata.net]: " DB_HOST
  read -rp "Database name [${USER}_campusfix]: " DB_NAME
  read -rp "Database user [$USER]: " DB_USER
  read -rsp "Database password (hidden): " DB_PASS; echo
  read -rsp "Gemini API key (hidden, Enter to skip): " AI_KEY; echo
  read -rp "Gemini model (Enter to skip): " AI_MODEL
  export DB_HOST="${DB_HOST:-mysql-$USER.alwaysdata.net}" DB_NAME="${DB_NAME:-${USER}_campusfix}"
  export DB_USER="${DB_USER:-$USER}" DB_PASS AI_KEY AI_MODEL

  sql() { MYSQL_PWD="$DB_PASS" "$(command -v mariadb || command -v mysql)" -h "$DB_HOST" -u "$DB_USER" "$DB_NAME" "$@"; }

  # schema.sql drops tables, so only import into an empty database.
  TABLES=$(sql -N -e 'SHOW TABLES')
  if [ -n "$TABLES" ]; then
    echo "The database $DB_NAME already has tables. Nothing was changed. Use an empty database."
    exit 1
  fi
  sql < "$TMP/database/schema.sql"
  sql < "$TMP/database/seed.sql"
  # The demo password is on GitHub, so nobody may log in with it here.
  sql -e "UPDATE users SET password_hash = '!', security_answer_hash = '!' WHERE id IN (1, 2)"

  (umask 077; php -r 'echo "<?php\nreturn ", var_export([
    "db_host" => getenv("DB_HOST"), "db_name" => getenv("DB_NAME"),
    "db_user" => getenv("DB_USER"), "db_pass" => getenv("DB_PASS"),
    "ai_key" => getenv("AI_KEY"), "ai_model" => getenv("AI_MODEL"),
    "dev_user_id" => null,
  ], true), ";\n";' > "$TMP/backend/config.php")
fi

mkdir -p "$SITE"
cp -r "$TMP/backend" "$SITE/"
chmod 755 "$SITE/backend/uploads" "$SITE/backend/storage"
echo "Files are in $SITE/backend"

check() {
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' "$URL/$1" || true)
  if [ "$code" = "$2" ]; then echo "OK    $code $1"; else echo "WRONG $code $1 (expected $2)"; FAILED=1; fi
}
FAILED=0
check backend/api/system/health.php 200
check backend/api/auth/me.php 401
check backend/config.php 403
check backend/lib/bootstrap.php 403
check backend/storage/ 403
check backend/uploads/ 403
[ "$FAILED" = 0 ] && echo "Live at $URL/backend/api" || { echo "Some checks failed."; exit 1; }
