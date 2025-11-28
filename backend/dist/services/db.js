"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pgPool = exports.mysqlPool = void 0;
exports.getEmployees = getEmployees;
exports.createEmployee = createEmployee;
exports.updateEmployee = updateEmployee;
exports.deleteEmployee = deleteEmployee;
const promise_1 = __importDefault(require("mysql2/promise"));
const pg_1 = require("pg");
const config_1 = require("../config");
exports.mysqlPool = promise_1.default.createPool({
    host: config_1.config.mysql.host,
    port: config_1.config.mysql.port,
    user: config_1.config.mysql.user,
    password: config_1.config.mysql.password,
    database: config_1.config.mysql.database,
    connectionLimit: 10
});
exports.pgPool = new pg_1.Pool({
    host: config_1.config.postgres.host,
    port: config_1.config.postgres.port,
    user: config_1.config.postgres.user,
    password: config_1.config.postgres.password,
    database: config_1.config.postgres.database,
    max: 10
});
async function getEmployees() {
    const [rows] = await exports.mysqlPool.query("SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees ORDER BY updated_at DESC");
    return rows;
}
async function createEmployee(emp) {
    const [result] = await exports.mysqlPool.execute("INSERT INTO employees (first_name, last_name, email, department, position, salary, hire_date, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())", [emp.first_name, emp.last_name, emp.email, emp.department, emp.position, emp.salary, emp.hire_date]);
    const insertId = result.insertId;
    const [rows] = await exports.mysqlPool.query("SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees WHERE id = ?", [insertId]);
    return rows[0];
}
async function updateEmployee(id, emp) {
    const fields = [];
    const values = [];
    if (emp.first_name !== undefined) {
        fields.push('first_name = ?');
        values.push(emp.first_name);
    }
    if (emp.last_name !== undefined) {
        fields.push('last_name = ?');
        values.push(emp.last_name);
    }
    if (emp.email !== undefined) {
        fields.push('email = ?');
        values.push(emp.email);
    }
    if (emp.department !== undefined) {
        fields.push('department = ?');
        values.push(emp.department);
    }
    if (emp.position !== undefined) {
        fields.push('position = ?');
        values.push(emp.position);
    }
    if (emp.salary !== undefined) {
        fields.push('salary = ?');
        values.push(emp.salary);
    }
    if (emp.hire_date !== undefined) {
        fields.push('hire_date = ?');
        values.push(emp.hire_date);
    }
    fields.push('updated_at = NOW()');
    values.push(id);
    await exports.mysqlPool.execute(`UPDATE employees SET ${fields.join(', ')} WHERE id = ?`, values);
    const [rows] = await exports.mysqlPool.query("SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees WHERE id = ?", [id]);
    const list = rows;
    return list.length ? list[0] : null;
}
async function deleteEmployee(id) {
    await exports.mysqlPool.execute("DELETE FROM employees WHERE id = ?", [id]);
}
