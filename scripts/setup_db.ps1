$env:PGPASSWORD='Lolo5487'

$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'

& $psql -U postgres -h localhost -c "SELECT version();"
& $psql -U postgres -h localhost -c "CREATE USER fleetuser WITH PASSWORD 'Lolo5487';"
& $psql -U postgres -h localhost -c "CREATE DATABASE fleetdb OWNER fleetuser;"
& $psql -U postgres -h localhost -c "GRANT ALL PRIVILEGES ON DATABASE fleetdb TO fleetuser;"
& $psql -U fleetuser -h localhost -d fleetdb -f 'C:\Users\HP 840 G5\Downloads\SIG-EIT3-FleetTracking\db\init.sql'
