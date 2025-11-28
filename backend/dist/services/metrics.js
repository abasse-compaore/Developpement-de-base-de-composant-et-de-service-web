"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncStatus = exports.syncTotal = exports.lastSyncTimestamp = exports.syncErrors = exports.syncDuration = void 0;
exports.getMetricsRegistry = getMetricsRegistry;
const prom_client_1 = __importDefault(require("prom-client"));
const collectDefaultMetrics = prom_client_1.default.collectDefaultMetrics;
collectDefaultMetrics();
exports.syncDuration = new prom_client_1.default.Histogram({
    name: "employee_sync_duration_seconds",
    help: "Durée de la synchronisation des employés (s)",
    buckets: [0.5, 1, 2, 5, 10, 30, 60]
});
exports.syncErrors = new prom_client_1.default.Counter({
    name: "employee_sync_errors_total",
    help: "Nombre total d'erreurs lors de la synchronisation des employés"
});
exports.lastSyncTimestamp = new prom_client_1.default.Gauge({
    name: "employee_sync_last_run_timestamp",
    help: "Timestamp Unix de la dernière synchronisation réussie"
});
exports.syncTotal = new prom_client_1.default.Counter({
    name: "employee_sync_total",
    help: "Nombre total de synchronisations déclenchées"
});
exports.syncStatus = new prom_client_1.default.Gauge({
    name: "employee_sync_status",
    help: "Statut de la synchronisation (1=succès, 0=échec, -1=idle)"
});
function getMetricsRegistry() {
    return prom_client_1.default.register;
}
