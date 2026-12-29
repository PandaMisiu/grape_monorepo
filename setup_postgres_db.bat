@echo off
setlocal enabledelayedexpansion

REM === Connection Settings ===
REM Set PGPASSWORD to the postgres superuser password
set PGPASSWORD=admin
set PGUSER=postgres
set PGHOST=localhost
set PGPORT=5432

REM Where temporary SQL files will be created
set TMPDIR=%~dp0sql_tmp
if not exist "%TMPDIR%" mkdir "%TMPDIR%"

echo ==========================================
echo Creating role and databases (if missing)...
echo ==========================================

REM Create admin role if not exists
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'admin') THEN CREATE ROLE admin WITH LOGIN PASSWORD 'admin'; END IF; END $$;"

REM Ensure databases exist: try ALTER (will fail if DB missing) then CREATE
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "ALTER DATABASE message_service OWNER TO admin;" 2>nul || psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "CREATE DATABASE message_service OWNER admin;"
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "ALTER DATABASE user_service OWNER TO admin;" 2>nul || psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "CREATE DATABASE user_service OWNER admin;"
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "ALTER DATABASE server_service OWNER TO admin;" 2>nul || psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v ON_ERROR_STOP=1 -q -c "CREATE DATABASE server_service OWNER admin;"

echo.
echo ==========================================
echo Writing SQL files...
echo ==========================================

REM --- USER_SERVICE SQL ---
set USQL=%TMPDIR%\user_service.sql
> "%USQL%" (
  echo BEGIN;
  echo CREATE TABLE IF NOT EXISTS user_model (
  echo    user_id VARCHAR PRIMARY KEY,
  echo    display_username VARCHAR,
  echo    username VARCHAR UNIQUE NOT NULL,
  echo    email VARCHAR UNIQUE NOT NULL,
  echo    birth_date TIMESTAMP NOT NULL,
  echo    phone_number VARCHAR UNIQUE
  echo );
  echo CREATE TABLE IF NOT EXISTS friendship (
  echo    friendship_id VARCHAR PRIMARY KEY,
  echo    user_1_id VARCHAR NOT NULL,
  echo    user_2_id VARCHAR NOT NULL,
  echo    created_at TIMESTAMP NOT NULL,
  echo    FOREIGN KEY (user_1_id) REFERENCES user_model(user_id),
  echo    FOREIGN KEY (user_2_id) REFERENCES user_model(user_id)
  echo );
  echo CREATE TABLE IF NOT EXISTS invite (
  echo    invite_id VARCHAR PRIMARY KEY,
  echo    sender_id VARCHAR NOT NULL,
  echo    receiver_id VARCHAR NOT NULL,
  echo    status VARCHAR NOT NULL,
  echo    created_at TIMESTAMP NOT NULL,
  echo    FOREIGN KEY (sender_id) REFERENCES user_model(user_id),
  echo    FOREIGN KEY (receiver_id) REFERENCES user_model(user_id)
  echo );
  echo COMMIT;
)

REM --- SERVER_SERVICE SQL ---
set SSQL=%TMPDIR%\server_service.sql
> "%SSQL%" (
  echo BEGIN;
  echo CREATE TABLE IF NOT EXISTS server (
  echo    server_id VARCHAR PRIMARY KEY,
  echo    name VARCHAR NOT NULL,
  echo    owner_id VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL
  echo );
  echo CREATE TABLE IF NOT EXISTS server_role (
  echo    role_id VARCHAR PRIMARY KEY,
  echo    server_id VARCHAR NOT NULL,
  echo    role_name VARCHAR NOT NULL,
  echo    position INTEGER NOT NULL,
  echo    permissions TEXT[]
  echo );
  echo CREATE TABLE IF NOT EXISTS member (
  echo    member_id VARCHAR PRIMARY KEY,
  echo    server_id VARCHAR NOT NULL,
  echo    user_id VARCHAR NOT NULL,
  echo    server_username VARCHAR,
  echo    roles TEXT[],
  echo    joined_at TIMESTAMPTZ NOT NULL
  echo );
  echo CREATE TABLE IF NOT EXISTS ban (
  echo    ban_id VARCHAR PRIMARY KEY,
  echo    server_id VARCHAR NOT NULL,
  echo    user_id VARCHAR NOT NULL,
  echo    banned_at TIMESTAMPTZ NOT NULL,
  echo    banned_by VARCHAR NOT NULL
  echo );
  echo CREATE TABLE IF NOT EXISTS channel_group (
  echo    group_id VARCHAR PRIMARY KEY,
  echo    server_id VARCHAR NOT NULL,
  echo    group_name VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL,
  echo    position INTEGER NOT NULL
  echo );
  echo CREATE TABLE IF NOT EXISTS channel (
  echo    channel_id VARCHAR PRIMARY KEY,
  echo    channel_group_id VARCHAR NOT NULL,
  echo    channel_name VARCHAR NOT NULL,
  echo    type VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL,
  echo    position INTEGER NOT NULL
  echo );
  echo CREATE TABLE IF NOT EXISTS invite (
  echo    invite_id VARCHAR PRIMARY KEY,
  echo    server_id VARCHAR NOT NULL,
  echo    code VARCHAR NOT NULL,
  echo    created_by VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL,
  echo    expires_at TIMESTAMPTZ
  echo );
  echo CREATE TABLE IF NOT EXISTS user_server_order (
  echo    order_id VARCHAR PRIMARY KEY,
  echo    user_id VARCHAR NOT NULL,
  echo    server_id VARCHAR NOT NULL,
  echo    position INTEGER NOT NULL
  echo );
  echo COMMIT;
)

REM --- MESSAGE_SERVICE SQL ---
set MSQL=%TMPDIR%\message_service.sql
> "%MSQL%" (
  echo BEGIN;
  echo CREATE TABLE IF NOT EXISTS server_message (
  echo    message_id VARCHAR PRIMARY KEY,
  echo    channel_id VARCHAR NOT NULL,
  echo    sender_id VARCHAR NOT NULL,
  echo    content VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL,
  echo    edited_at TIMESTAMPTZ
  echo );
  echo CREATE TABLE IF NOT EXISTS private_message (
  echo    message_id VARCHAR PRIMARY KEY,
  echo    chat_id VARCHAR NOT NULL,
  echo    sender_id VARCHAR NOT NULL,
  echo    content VARCHAR NOT NULL,
  echo    created_at TIMESTAMPTZ NOT NULL,
  echo    edited_at TIMESTAMPTZ
  echo );
  echo CREATE TABLE IF NOT EXISTS private_chat (
  echo    chat_id VARCHAR PRIMARY KEY,
  echo    user_1_id VARCHAR NOT NULL,
  echo    user_2_id VARCHAR NOT NULL,
  echo    last_message_sent_at TIMESTAMP,
  echo    created_at TIMESTAMP NOT NULL
  echo );
  echo COMMIT;
)

echo.
echo ==========================================
echo Applying SQL files to databases...
echo ==========================================

psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -d user_service -v ON_ERROR_STOP=1 -f "%USQL%"
if errorlevel 1 (
  echo ERROR: failed to apply %USQL% to user_service
  goto :end
)

psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -d server_service -v ON_ERROR_STOP=1 -f "%SSQL%"
if errorlevel 1 (
  echo ERROR: failed to apply %SSQL% to server_service
  goto :end
)

psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -d message_service -v ON_ERROR_STOP=1 -f "%MSQL%"
if errorlevel 1 (
  echo ERROR: failed to apply %MSQL% to message_service
  goto :end
)

echo.
echo ==========================================
echo ✅ Done — tables created where specified.
echo ==========================================

:end
echo.
echo Temporary SQL files are in: %TMPDIR%
echo If everything is ok you can remove that folder.
pause
