"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const employees_1 = __importDefault(require("./routes/employees"));
const metrics_1 = require("./services/metrics");
const pentahoService_1 = require("./services/pentahoService");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
app.use("/api/employees", employees_1.default);
app.post("/api/sync/trigger", async (_req, res) => {
    try {
        const status = await (0, pentahoService_1.triggerPentahoSync)();
        res.json(status);
    }
    catch (error) {
        res.status(500).json({
            status: 'error',
            progress: 0,
            message: error.message || 'Erreur lors du déclenchement de la synchronisation'
        });
    }
});
app.get("/api/sync/status", (_req, res) => {
    res.json((0, pentahoService_1.getSyncStatus)());
});
app.get("/metrics", async (_req, res) => {
    const register = (0, metrics_1.getMetricsRegistry)();
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
});
app.listen(config_1.config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on port ${config_1.config.port}`);
});
