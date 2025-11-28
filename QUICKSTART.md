# 🚀 Guide de démarrage rapide

## Installation et lancement

### 1. Prérequis
- Docker Desktop installé et démarré
- Au moins 4GB de RAM disponibles
- Ports libres: 3000, 5173, 3306, 5432, 9090

### 2. Démarrer l'application

```bash
# Cloner ou naviguer vers le projet
cd "Projet DCSW"

# Démarrer tous les services
docker-compose up -d

# Vérifier que tous les services sont démarrés
docker-compose ps
```

### 3. Accéder aux services

Une fois tous les conteneurs démarrés (cela peut prendre 1-2 minutes):

- **Frontend Dashboard**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **Prometheus**: http://localhost:9090
- **MySQL**: localhost:3306 (user: root, password: root)
- **PostgreSQL**: localhost:5432 (user: postgres, password: postgres)

### 4. Utilisation

1. **Dashboard**: Ouvrez http://localhost:5173 dans votre navigateur
2. **Voir les employés**: Les employés de test sont automatiquement chargés
3. **Synchroniser**: Cliquez sur "🚀 Start Sync" pour déclencher une synchronisation
4. **Métriques**: Consultez les métriques en temps réel sur le dashboard
5. **Prometheus**: Visualisez les métriques détaillées sur http://localhost:9090

### 5. Commandes utiles

```bash
# Voir les logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f pentaho

# Redémarrer un service
docker-compose restart backend

# Arrêter tous les services
docker-compose down

# Arrêter et supprimer les volumes (réinitialiser les données)
docker-compose down -v
```

### 6. Dépannage

**Les services ne démarrent pas:**
- Vérifiez que Docker Desktop est démarré
- Vérifiez les ports disponibles: `netstat -an | findstr "3000 5173 3306 5432 9090"`
- Consultez les logs: `docker-compose logs`

**Le frontend ne se connecte pas au backend:**
- Attendez 30 secondes que le backend soit complètement démarré
- Vérifiez les logs du backend: `docker-compose logs backend`

**Les bases de données ne sont pas accessibles:**
- Attendez que les healthchecks passent (peut prendre 1-2 minutes)
- Vérifiez: `docker-compose ps` (tous les services doivent être "Up")

### 7. Structure des données

Les données de test incluent 5 employés dans différents départements:
- IT (2 employés)
- HR (1 employé)
- Finance (1 employé)
- Marketing (1 employé)

### 8. API REST

Testez l'API directement:

```bash
# Liste des employés
curl http://localhost:3000/api/employees

# Créer un employé
curl -X POST http://localhost:3000/api/employees \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Test","last_name":"User","email":"test@example.com","department":"IT","position":"Developer","salary":60000,"hire_date":"2024-01-01"}'

# Déclencher une synchronisation
curl -X POST http://localhost:3000/api/sync/trigger

# Vérifier le statut
curl http://localhost:3000/api/sync/status

# Métriques Prometheus
curl http://localhost:3000/metrics
```

## 🎉 C'est prêt!

Votre application de synchronisation d'employés est maintenant opérationnelle!


