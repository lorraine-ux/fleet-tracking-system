$env:PGPASSWORD='Lolo5487'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'

& $psql -U postgres -d fleetdb -c "CREATE EXTENSION IF NOT EXISTS postgis;"
& $psql -U fleetuser -d fleetdb -f 'C:\Users\HP 840 G5\Downloads\SIG-EIT3-FleetTracking\db\init.sql'
