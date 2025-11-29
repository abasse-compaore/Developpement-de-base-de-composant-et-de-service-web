# 🔄 Employee Synchronization Application

> **Projet développé par le Groupe 1**  
> **Membres de l'équipe :**  
> - COMPAORE Abasse  
> - SONG-NABA Jérémie  
> - TIENDREBEOGO Ouseipha

---

Application complète de synchronisation d'employés avec backend Node.js/TypeScript, Pentaho PDI, frontend Vue.js 3 et monitoring Prometheus.

## 🏗️ Architecture

- **Backend**: Node.js + Express + TypeScript
  - Double connexion MySQL + PostgreSQL
  - Service d'intégration Pentaho
  - Métriques Prometheus custom
  - API REST complète

- **Pentaho PDI**: 
  - Transformation de synchronisation incrémentale
  - Job de synchronisation planifié
  - Gestion des erreurs et logs

- **Frontend**: Vue.js 3
  - Dashboard de monitoring temps réel
  - Composants CRUD employés animés
  - Bouton de synchronisation avec progression
  - Graphiques de métriques Prometheus

- **Monitoring**: 
  - Prometheus pour métriques Node.js
  - Alerting sur erreurs de synchronisation

## 🚀 Démarrage rapide

### Prérequis
- Docker et Docker Compose installés

### 🚀 Lancement du projet

Pour démarrer l'application, exécutez la commande suivante à la racine du projet :

```bash
docker-compose up -d
```

## ⚙️ Installation et configuration du projet
```bash
git clone <repository-url>
cd "Projet DCSW"
```

```bash
docker-compose up -d
```

3. Accéder aux services:
   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:3000/api
   - **Prometheus**: http://localhost:9090
   - **MySQL**: localhost:3306
   - **PostgreSQL**: localhost:5432

## 📁 Structure du projet

```
.
├── backend/              # Backend Node.js/TypeScript
│   ├── src/
│   │   ├── config.ts
│   │   ├── index.ts
│   │   ├── routes/
│   │   └── services/
│   ├── Dockerfile
│   └── package.json
├── frontend/            # Frontend Vue.js 3
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   └── services/
│   ├── Dockerfile
│   └── package.json
├── pentaho/             # Configuration Pentaho PDI
│   ├── transformations/
│   ├── jobs/
│   ├── scripts/
│   └── Dockerfile
├── prometheus/          # Configuration Prometheus
│   ├── prometheus.yml
│   ├── alert_rules.yml
│   └── Dockerfile
├── mysql/               # Scripts d'initialisation MySQL
├── postgres/            # Scripts d'initialisation PostgreSQL
└── docker-compose.yml   # Configuration Docker Compose
```

## 🔌 API Endpoints

### Employees
- `GET /api/employees` - Liste tous les employés
- `GET /api/employees/:id` - Détails d'un employé
- `POST /api/employees` - Créer un employé
- `PUT /api/employees/:id` - Mettre à jour un employé
- `DELETE /api/employees/:id` - Supprimer un employé

### Synchronisation
- `POST /api/sync/trigger` - Déclencher une synchronisation
- `GET /api/sync/status` - Statut de la synchronisation

### Métriques
- `GET /metrics` - Métriques Prometheus

## 📊 Métriques Prometheus

L'application expose les métriques suivantes:
- `sync_total` - Nombre total de synchronisations
- `sync_errors_total` - Nombre d'erreurs de synchronisation
- `sync_duration_seconds` - Durée des synchronisations
- `sync_status` - Statut de la dernière synchronisation (1=succès, 0=échec)
- `employees_total` - Nombre total d'employés

## 🚨 Alertes Prometheus

Les règles d'alerte suivantes sont configurées:
- **HighSyncErrorRate**: Taux d'erreur de synchronisation élevé
- **SyncFailure**: Échec de synchronisation détecté
- **SlowSync**: Synchronisation lente (>5 minutes)
- **NoRecentSync**: Aucune synchronisation récente (>1 heure)

## 🔧 Configuration

Les variables d'environnement peuvent être modifiées dans `docker-compose.yml` ou via un fichier `.env`.

### Variables principales:
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DB`
- `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DB`
- `PENTAHO_BASE_URL`, `PENTAHO_USER`, `PENTAHO_PASSWORD`

## 🛠️ Développement

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📝 Notes

- Les données de test sont automatiquement insérées dans MySQL au démarrage
- La synchronisation incrémentale utilise le champ `updated_at` pour identifier les modifications
- Les logs Pentaho sont stockés dans `pentaho/logs/`

## 🐛 Dépannage

Si les services ne démarrent pas correctement:
1. Vérifier que les ports ne sont pas déjà utilisés
2. Vérifier les logs: `docker-compose logs [service-name]`
3. Redémarrer les services: `docker-compose restart`

## 📄 Licence

MIT

