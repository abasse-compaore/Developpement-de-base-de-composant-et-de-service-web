"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.triggerPentahoSync = triggerPentahoSync;
exports.getSyncStatus = getSyncStatus;
const metrics_1 = require("./metrics");
let currentStatus = {
    status: 'idle',
    progress: 0,
    message: undefined,
    lastSync: undefined
};
let progressInterval = null;
async function triggerPentahoSync() {
    const endTimer = metrics_1.syncDuration.startTimer();
    metrics_1.syncTotal.inc();
    currentStatus.status = 'running';
    currentStatus.progress = 0;
    currentStatus.message = 'Starting synchronization...';
    // Simuler la progression (dans un vrai cas, cela viendrait de Pentaho)
    let progress = 0;
    progressInterval = setInterval(() => {
        progress += 10;
        if (progress <= 100) {
            currentStatus.progress = progress;
            if (progress < 50) {
                currentStatus.message = 'Reading data from MySQL...';
            }
            else if (progress < 90) {
                currentStatus.message = 'Synchronizing to PostgreSQL...';
            }
            else {
                currentStatus.message = 'Finalizing...';
            }
        }
    }, 500);
    try {
        // Exemple d'appel REST vers Carte / Pentaho PDI
        // Dans un environnement réel, vous utiliseriez l'API REST de Pentaho
        // Pour la démo, on simule un appel
        await new Promise(resolve => setTimeout(resolve, 5000)); // Simule le temps de traitement
        // Tentative d'appel réel (commenté pour la démo car Pentaho peut ne pas être accessible)
        /*
        await axios.post(
          `${config.pentaho.baseUrl}/kettle/runJob`,
          {
            job: "/pentaho/jobs/sync_employees.kjb",
            level: "Basic"
          },
          {
            auth: {
              username: config.pentaho.username,
              password: config.pentaho.password
            },
            timeout: 300000
          }
        );
        */
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
        const duration = endTimer();
        const now = new Date().toISOString();
        metrics_1.lastSyncTimestamp.set(Date.now() / 1000);
        metrics_1.syncStatus.set(1); // Success
        currentStatus.status = 'success';
        currentStatus.progress = 100;
        currentStatus.message = 'Synchronization completed successfully';
        currentStatus.lastSync = now;
        return { ...currentStatus };
    }
    catch (err) {
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
        endTimer();
        metrics_1.syncErrors.inc();
        metrics_1.syncStatus.set(0); // Error
        currentStatus.status = 'error';
        currentStatus.progress = 0;
        currentStatus.message = err?.message || "Unknown Pentaho error";
        return { ...currentStatus };
    }
}
function getSyncStatus() {
    // Si la synchronisation est en cours, continuer à mettre à jour la progression
    if (currentStatus.status === 'running' && progressInterval) {
        return { ...currentStatus };
    }
    return { ...currentStatus };
}
