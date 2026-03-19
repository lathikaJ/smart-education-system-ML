# Master Setup Script for Smart Education DSS
$ErrorActionPreference = "Stop"

# 1. Define Paths
$ProjectRoot = "C:\Users\ADMIN\Downloads\smart_education\smart_education"
$BackendDir = "$ProjectRoot\backend"
$FrontendDir = "$ProjectRoot\frontend"

Write-Host "--- 1/4: Setting up Backend ---" -ForegroundColor Cyan
Set-Location $BackendDir

# Create Venv if it doesn't exist
if (-not (Test-Path "venv")) {
    Write-Host "Creating Virtual Environment..."
    python -m venv venv
}

# Activate Venv
Write-Host "Activating Environment..."
& ".\venv\Scripts\Activate.ps1"

# Install dependencies one-by-one with long timeout to prevent crashes
Write-Host "Installing Libraries (this may take a few minutes)..."
$packages = "fastapi==0.110.0", "uvicorn==0.27.1", "sqlalchemy==2.0.28", "scikit-learn==1.4.1.post1", "xgboost==2.0.3", "shap==0.44.1", "pandas==2.2.1", "pydantic-settings==2.2.1", "python-dotenv", "joblib"

foreach ($pkg in $packages) {
    Write-Host "Installing $pkg..."
    try {
        pip install --default-timeout=1000 $pkg
    } catch {
        Write-Warning "Failed to install $pkg, retrying..."
        pip install --default-timeout=1000 $pkg
    }
}

Write-Host "--- 2/4: Initializing Local Database ---" -ForegroundColor Cyan
# Run ingestion to create tables and add data
python -m app.services.ingestion

Write-Host "--- 3/4: Setting up Frontend ---" -ForegroundColor Cyan
Set-Location $FrontendDir
npm install

Write-Host "`n--- 4/4: SETUP COMPLETE! ---" -ForegroundColor Green
Write-Host "To run the app, use these two commands in separate terminals:" -ForegroundColor Yellow
Write-Host "1. Backend: cd $BackendDir; .\venv\Scripts\activate; uvicorn app.main:app --reload"
Write-Host "2. Frontend: cd $FrontendDir; npm run dev"
