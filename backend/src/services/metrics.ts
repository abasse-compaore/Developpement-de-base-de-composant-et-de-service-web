import client from "prom-client";

const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

export const syncDuration = new client.Histogram({
  name: "employee_sync_duration_seconds",
  help: "Durée de la synchronisation des employés (s)",
  buckets: [0.5, 1, 2, 5, 10, 30, 60]
});

export const syncErrors = new client.Counter({
  name: "employee_sync_errors_total",
  help: "Nombre total d'erreurs lors de la synchronisation des employés"
});

export const lastSyncTimestamp = new client.Gauge({
  name: "employee_sync_last_run_timestamp",
  help: "Timestamp Unix de la dernière synchronisation réussie"
});

export const syncTotal = new client.Counter({
  name: "employee_sync_total",
  help: "Nombre total de synchronisations déclenchées"
});

export const syncStatus = new client.Gauge({
  name: "employee_sync_status",
  help: "Statut de la synchronisation (1=succès, 0=échec, -1=idle)"
});

export function getMetricsRegistry() {
  return client.register;
}


