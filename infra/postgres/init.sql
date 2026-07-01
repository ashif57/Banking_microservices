-- Create the second database for the transaction service
-- (The first DB 'banking_accounts' is created by POSTGRES_DB env var)
SELECT 'CREATE DATABASE banking_transactions OWNER banking_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'banking_transactions')\gexec
