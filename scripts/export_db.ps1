# Export database script for Fleet Tracking System
# This script uses pg_dump to create a backup of the 'fleetdb' database.

$BackupFile = "..\db\backup.sql"
$DBName = "fleetdb"
$DBUser = "fleetuser"

Write-Host "Exporting database $DBName to $BackupFile..." -ForegroundColor Cyan

# Ensure the db directory exists
if (-not (Test-Path "..\db")) {
    New-Item -ItemType Directory -Path "..\db"
}

# Run pg_dump using absolute path
& "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -U $DBUser -d $DBName > $BackupFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "Database exported successfully!" -ForegroundColor Green
}
else {
    Write-Host "Failed to export database. Make sure PostgreSQL is in your PATH and fleetdb exists." -ForegroundColor Red
}
