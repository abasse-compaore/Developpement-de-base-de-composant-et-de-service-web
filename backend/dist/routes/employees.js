"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../services/db");
const router = (0, express_1.Router)();
router.get("/", async (_req, res) => {
    try {
        const employees = await (0, db_1.getEmployees)();
        res.json(employees);
    }
    catch (e) {
        res.status(500).json({ message: "Erreur lors de la récupération des employés", error: e.message });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const employees = await (0, db_1.getEmployees)();
        const employee = employees.find(emp => emp.id === id);
        if (!employee) {
            res.status(404).json({ message: "Employé non trouvé" });
        }
        else {
            res.json(employee);
        }
    }
    catch (e) {
        res.status(500).json({ message: "Erreur lors de la récupération de l'employé", error: e.message });
    }
});
router.post("/", async (req, res) => {
    try {
        const employee = await (0, db_1.createEmployee)(req.body);
        res.status(201).json(employee);
    }
    catch (e) {
        res.status(500).json({ message: "Erreur lors de la création de l'employé", error: e.message });
    }
});
router.put("/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const employee = await (0, db_1.updateEmployee)(id, req.body);
        if (!employee) {
            res.status(404).json({ message: "Employé non trouvé" });
        }
        else {
            res.json(employee);
        }
    }
    catch (e) {
        res.status(500).json({ message: "Erreur lors de la mise à jour de l'employé", error: e.message });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        await (0, db_1.deleteEmployee)(id);
        res.status(204).send();
    }
    catch (e) {
        res.status(500).json({ message: "Erreur lors de la suppression de l'employé", error: e.message });
    }
});
exports.default = router;
