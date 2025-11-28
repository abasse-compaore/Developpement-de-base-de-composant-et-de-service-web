#!/bin/bash

# Script pour exécuter la synchronisation Pentaho
PENTAHO_HOME="/opt/pentaho/data-integration"
JOB_FILE="/pentaho/jobs/sync_employees.kjb"
LOG_FILE="/pentaho/logs/sync_$(date +%Y%m%d_%H%M%S).log"

echo "Executing Pentaho job: $JOB_FILE"
echo "Log file: $LOG_FILE"

# Exécuter le job avec Kitchen
$PENTAHO_HOME/kitchen.sh \
  -file="$JOB_FILE" \
  -level=Basic \
  -logfile="$LOG_FILE" \
  -param:mysql_host=mysql \
  -param:mysql_port=3306 \
  -param:mysql_user=root \
  -param:mysql_password=root \
  -param:mysql_database=employees_db \
  -param:pg_host=postgres \
  -param:pg_port=5432 \
  -param:pg_user=postgres \
  -param:pg_password=postgres \
  -param:pg_database=employees_db

EXIT_CODE=$?

if [ $EXIT_CODE -eq 0 ]; then
  echo "Synchronization completed successfully"
else
  echo "Synchronization failed with exit code: $EXIT_CODE"
  exit $EXIT_CODE
fi


