@echo off
echo 🚀 Deploying PeerSync to Vercel with Neon Database...

echo.
echo 📦 Installing dependencies...
cd BACKEND
call npm install
if %errorlevel% neq 0 (
    echo ❌ Backend dependency installation failed
    pause
    exit /b 1
)

echo.
echo 🗄️ Initializing Neon database...
call npm run init-db
if %errorlevel% neq 0 (
    echo ⚠️ Database initialization failed, but continuing...
)

cd ..\FRONTEND\frontone
echo.
echo 📦 Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Frontend dependency installation failed
    pause
    exit /b 1
)

cd ..\..
echo.
echo 🚀 Deploying to Vercel...
call vercel --prod
if %errorlevel% neq 0 (
    echo ❌ Vercel deployment failed
    pause
    exit /b 1
)

echo.
echo ✅ Deployment completed successfully!
echo 🌐 Your app should be live on Vercel
echo 💾 Connected to Neon PostgreSQL database
pause