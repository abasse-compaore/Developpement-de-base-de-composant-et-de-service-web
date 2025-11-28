# Configuration Pentaho PDI

Ce répertoire contient la configuration Pentaho PDI pour la synchronisation des employés.

## Structure

- `transformations/` - Transformations Kettle (.ktr)
  - `sync_incremental.ktr` - Transformation de synchronisation incrémentale MySQL → PostgreSQL

- `jobs/` - Jobs Kettle (.kjb)
  - `sync_employees.kjb` - Job de synchronisation planifié avec gestion d'erreurs

- `scripts/` - Scripts shell pour l'exécution
  - `entrypoint.sh` - Script d'entrée du conteneur Docker
  - `run-sync.sh` - Script d'exécution de la synchronisation

- `logs/` - Répertoire pour les logs de synchronisation

## Installation Pentaho PDI (pour environnement réel)

Pour utiliser Pentaho PDI dans un environnement réel, vous devez :

1. **Télécharger Pentaho Data Integration (PDI)**
   - Télécharger depuis https://sourceforge.net/projects/pentaho/
   - Version recommandée : 9.x ou supérieure

2. **Installer dans le conteneur Docker**
   ```dockerfile
   # Dans le Dockerfile, ajouter :
   RUN wget https://sourceforge.net/projects/pentaho/files/.../pdi-ce-xxx.zip
   RUN unzip pdi-ce-xxx.zip -d /opt/pentaho/
   ```

3. **Configurer les drivers JDBC**
   - MySQL : `mysql-connector-java.jar`
   - PostgreSQL : `postgresql.jar`
   - Placer dans `/opt/pentaho/data-integration/lib/`

4. **Exécuter les jobs**
   ```bash
   /opt/pentaho/data-integration/kitchen.sh \
     -file=/pentaho/jobs/sync_employees.kjb \
     -level=Basic \
     -param:mysql_host=mysql \
     -param:mysql_port=3306 \
     ...
   ```

## Mode Démo

Dans le mode démo actuel, le service Pentaho simule le comportement :
- Le conteneur démarre et attend les bases de données
- Les jobs peuvent être déclenchés via l'API backend
- La synchronisation est simulée avec progression

## Utilisation

### Via l'API Backend
```bash
# Déclencher une synchronisation
curl -X POST http://localhost:3000/api/sync/trigger

# Vérifier le statut
curl http://localhost:3000/api/sync/status
```

### Via Docker
```bash
# Exécuter manuellement le script de synchronisation
docker exec employee-sync-pentaho /pentaho/scripts/run-sync.sh
```

## Logs

Les logs sont stockés dans :
- Conteneur : `/pentaho/logs/`
- Local : `./pentaho/logs/`

Format : `sync_YYYYMMDD_HHMMSS.log`

## Configuration

Les paramètres de connexion sont passés via :
- Variables d'environnement dans `docker-compose.yml`
- Paramètres de ligne de commande dans les scripts

## Notes

- Les fichiers `.ktr` et `.kjb` sont des fichiers XML au format Pentaho
- Ils peuvent être édités avec Pentaho Data Integration (Spoon)
- Pour un environnement de production, utilisez Pentaho Server ou Carte


