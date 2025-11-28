"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: parseInt(process.env.BACKEND_PORT || "3000", 10),
    mysql: {
        host: process.env.MYSQL_HOST || "mysql",
        port: parseInt(process.env.MYSQL_PORT || "3306", 10),
        user: process.env.MYSQL_USER || "root",
        password: process.env.MYSQL_PASSWORD || "root",
        database: process.env.MYSQL_DB || "employees_db"
    },
    postgres: {
        host: process.env.PG_HOST || "postgres",
        port: parseInt(process.env.PG_PORT || "5432", 10),
        user: process.env.PG_USER || "postgres",
        password: process.env.PG_PASSWORD || "postgres",
        database: process.env.PG_DB || "employees_db"
    },
    pentaho: {
        baseUrl: process.env.PENTAHO_BASE_URL || "http://pentaho:8080",
        username: process.env.PENTAHO_USER || "admin",
        password: process.env.PENTAHO_PASSWORD || "password"
    }
};
