import axios from "axios";
import { config } from "../config";
import { syncDuration, syncErrors, lastSyncTimestamp, syncTotal, syncStatus } from "./metrics";

export type SyncStatus = {
  status: 'idle' | 'running' | 'success' | 'error';
  progress: number;
  message?: string;
  lastSync?: string;
};

let currentStatus: SyncStatus = {
  status: 'idle',
  progress: 0,
  message: undefined,
  lastSync: undefined
};

let progressInterval: NodeJS.Timeout | null = null;

async function checkPentahoJobStatus(jobId: string): Promise<boolean> {
  try {
    const response = await axios.get(
      `${config.pentaho.baseUrl}/kettle/status/?name=sync_employees&xml=Y&id=${jobId}`,
      {
        auth: {
          username: config.pentaho.username,
          password: config.pentaho.password
        },
        timeout: 5000
      }
    );
    
    // Vérifier si le job est terminé
    const isFinished = response.data.includes('FINISHED');
    if (isFinished) {
      return true;
    }
    
    // Vérifier s'il y a une erreur
    if (response.data.includes('ERROR')) {
      throw new Error('Erreur lors de l\'exécution du job Pentaho');
    }
    
    return false;
  } catch (error) {
    console.error('Erreur lors de la vérification du statut du job Pentaho:', error);
    throw error;
  }
}

export async function triggerPentahoSync(): Promise<SyncStatus> {
  const endTimer = syncDuration.startTimer();
  syncTotal.inc();
  currentStatus.status = 'running';
  currentStatus.progress = 5;
  currentStatus.message = 'Démarrage de la synchronisation...';

  try {
    // Démarrer le job Pentaho
    const response = await axios.post(
      `${config.pentaho.baseUrl}/kettle/runJob`,
      new URLSearchParams({
        job: '/public/sync_employees.kjb',
        level: 'Basic'
      }),
      {
        auth: {
          username: config.pentaho.username,
          password: config.pentaho.password
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 10000
      }
    );

    const jobId = response.data.id;
    if (!jobId) {
      throw new Error('Impossible de démarrer le job Pentaho');
    }

    // Vérifier périodiquement l'état du job
    let isFinished = false;
    let attempts = 0;
    const maxAttempts = 60; // 5 minutes max (5s * 60 = 300s = 5min)
    
    while (!isFinished && attempts < maxAttempts) {
      attempts++;
      await new Promise(resolve => setTimeout(resolve, 5000)); // Attendre 5 secondes
      
      try {
        isFinished = await checkPentahoJobStatus(jobId);
        currentStatus.progress = Math.min(5 + (attempts * 1.5), 95); // Progression de 5% à 95%
        currentStatus.message = 'Synchronisation en cours...';
      } catch (error) {
        console.error('Erreur lors de la vérification du statut:', error);
      }
    }

    if (!isFinished) {
      throw new Error('La synchronisation a pris trop de temps');
    }

    const duration = endTimer();
    const now = new Date().toISOString();
    lastSyncTimestamp.set(Date.now() / 1000);
    syncStatus.set(1); // Success
    currentStatus.status = 'success';
    currentStatus.progress = 100;
    currentStatus.message = 'Synchronisation terminée avec succès';
    currentStatus.lastSync = now;
    
    return { ...currentStatus };
  } catch (err: any) {
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
    endTimer();
    syncErrors.inc();
    syncStatus.set(0); // Error
    currentStatus.status = 'error';
    currentStatus.progress = 0;
    currentStatus.message = err?.response?.data?.message || err?.message || "Erreur inconnue lors de la synchronisation";
    return { ...currentStatus };
  }
}

export function getSyncStatus(): SyncStatus {
  return { ...currentStatus };
}
