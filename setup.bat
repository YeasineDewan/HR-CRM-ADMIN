@echo off
echo Setting up MERN HR+CRM Application...
echo.

echo Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install root dependencies
    pause
    exit /b 1
)

echo.
echo Installing client dependencies...
cd client
call npm install
if %errorlevel% neq 0 (
    echo Failed to install client dependencies
    pause
    exit /b 1
)

echo.
echo Installing server dependencies...
cd ..\server
call npm install
if %errorlevel% neq 0 (
    echo Failed to install server dependencies
    pause
    exit /b 1
)

cd ..

echo.
echo Creating server environment file...
if not exist "server\.env" (
    copy "server\.env.example" "server\.env"
    echo Created server\.env from example
    echo Please edit server\.env with your configuration
) else (
    echo server\.env already exists
)

echo.
echo Setup complete!
echo.
echo Next steps:
echo 1. Edit server\.env with your MongoDB connection string
echo 2. Start MongoDB service
echo 3. Run 'npm run dev' to start the application
echo.
pause