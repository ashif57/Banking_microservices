#!/bin/sh
set -e

echo "Running database migrations..."
node src/db/migrate.js

echo "Starting account-service..."
exec node src/server.js
