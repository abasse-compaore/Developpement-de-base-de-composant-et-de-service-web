import express from "express";
import cors from "cors";
import { config } from "./config";
import employeesRouter from "./routes/employees";
import { getMetricsRegistry } from "./services/metrics";
import { SyncService } from "./services/syncService";

// Créer une instance du service de synchronisation
const syncService = new SyncService();

// Initialiser le service de synchronisation
syncService.initialize().catch(err => {
  console.error('Erreur lors de l\'initialisation du service de synchronisation:', err);
});

const app = express();

// Configuration CORS plus permissive pour le développement
app.use(cors({
  origin: true, // Autoriser toutes les origines
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  credentials: true,
  optionsSuccessStatus: 204,
  maxAge: 86400 // 24 heures
}));
app.use(express.json());

// Middleware pour logger les en-têtes CORS et gérer les pré-vérifications CORS
app.use((req, res, next) => {
  const origin = req.headers.origin || '*';
  console.log(`Requête reçue de l'origine : ${origin} - ${req.method} ${req.path}`);
  
  // Définir les en-têtes CORS
  res.header('Access-Control-Allow-Origin', origin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Répondre immédiatement aux requêtes OPTIONS (pré-vérification CORS)
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  next();
  
  next();
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/employees", employeesRouter);

// Variable pour suivre l'état de la synchronisation
let syncStatus = {
  status: 'idle', // 'idle' | 'syncing' | 'error'
  progress: 0,
  message: '',
  lastSync: null as Date | null,
  error: null as string | null
};

app.post("/api/sync/trigger", async (_req, res) => {
  try {
    // Mettre à jour le statut pour indiquer que la synchronisation est en cours
    syncStatus = {
      status: 'syncing',
      progress: 0,
      message: 'Synchronisation en cours...',
      lastSync: new Date(),
      error: null
    };

    // Démarrer la synchronisation de manière asynchrone
    syncService.syncEmployees()
      .then(result => {
        syncStatus = {
          status: 'idle',
          progress: 100,
          message: `Synchronisation réussie : ${result.synced} employés synchronisés`,
          lastSync: new Date(),
          error: null
        };
      })
      .catch(error => {
        console.error('Erreur lors de la synchronisation:', error);
        syncStatus = {
          status: 'error',
          progress: 0,
          message: 'Erreur lors de la synchronisation',
          lastSync: new Date(),
          error: error.message || 'Erreur inconnue'
        };
      });

    // Répondre immédiatement avec un statut de démarrage
    res.json({
      status: 'started',
      message: 'Démarrage de la synchronisation...',
      timestamp: new Date()
    });
  } catch (error: any) {
    console.error('Erreur lors du démarrage de la synchronisation:', error);
    res.status(500).json({ 
      status: 'error', 
      progress: 0, 
      message: error.message || 'Erreur lors du démarrage de la synchronisation' 
    });
  }
});

app.get("/api/sync/status", (_req, res) => {
  res.json(syncStatus);
});

app.get("/metrics", async (_req, res) => {
  const register = getMetricsRegistry();
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

app.listen(config.port, '0.0.0.0', () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on port ${config.port}`);
  console.log('CORS is enabled for all origins');
});


