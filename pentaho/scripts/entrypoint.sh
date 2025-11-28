#!/bin/bash
set -e

# Attendre que les services soient prêts
echo "En attente des services MySQL et PostgreSQL..."
/wait-for-it.sh mysql:3306 -t 60
/wait-for-it.sh postgres:5432 -t 60

# Exécuter le job de synchronisation
echo "Démarrage de la synchronisation..."
${PDI_HOME}/kitchen.sh \
  -file=${KETTLE_HOME}/jobs/sync_incremental.ktr \
  -level=Basic \
  -param:mysql_host=mysql \
  -param:mysql_port=3306 \
  -param:mysql_user=root \
  -param:mysql_password=root \
  -param:mysql_database=employees_db \
  -param:postgres_host=postgres \
  -param:postgres_port=5432 \
  -param:postgres_user=postgres \
  -param:postgres_password=postgres \
  -param:postgres_database=employees_db

echo "Synchronisation terminée."