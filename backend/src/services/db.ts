import mysql from "mysql2/promise";
import { Pool } from "pg";
import { config } from "../config";

console.log('Configuration de la connexion MySQL:', {
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  database: config.mysql.database
});

console.log('Configuration de la connexion MySQL:', {
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  database: config.mysql.database
});

const mysqlConfig: mysql.PoolOptions = {
  host: config.mysql.host,
  port: config.mysql.port,
  user: config.mysql.user,
  password: config.mysql.password,
  database: config.mysql.database,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  ssl: {
    rejectUnauthorized: false
  }
};

export const mysqlPool = mysql.createPool(mysqlConfig);

// Tester la connexion à la base de données
mysqlPool.getConnection()
  .then(connection => {
    console.log('Connexion à MySQL établie avec succès');
    connection.release();
  })
  .catch(err => {
    console.error('Erreur de connexion à MySQL:', err);
  });

export const pgPool = new Pool({
  host: config.postgres.host,
  port: config.postgres.port,
  user: config.postgres.user,
  password: config.postgres.password,
  database: config.postgres.database,
  max: 10
});

export type Employee = {
  id?: number;
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  hire_date: string;
  created_at?: string;
  updated_at?: string;
};

export async function getEmployees(): Promise<Employee[]> {
  try {
    console.log('Exécution de la requête getEmployees');
    const [rows] = await mysqlPool.query(
      "SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees ORDER BY updated_at DESC"
    );
    console.log(`Résultat de la requête getEmployees: ${Array.isArray(rows) ? rows.length : 0} employés trouvés`);
    return rows as Employee[];
  } catch (error) {
    console.error('Erreur dans getEmployees:', error);
    throw error;
  }
}

export async function createEmployee(emp: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
  const [result] = await mysqlPool.execute(
    "INSERT INTO employees (first_name, last_name, email, department, position, salary, hire_date, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
    [emp.first_name, emp.last_name, emp.email, emp.department, emp.position, emp.salary, emp.hire_date]
  );
  const insertId = (result as any).insertId as number;
  const [rows] = await mysqlPool.query(
    "SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees WHERE id = ?",
    [insertId]
  );
  return (rows as Employee[])[0];
}

export async function updateEmployee(id: number, emp: Partial<Employee>): Promise<Employee | null> {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (emp.first_name !== undefined) { fields.push('first_name = ?'); values.push(emp.first_name); }
  if (emp.last_name !== undefined) { fields.push('last_name = ?'); values.push(emp.last_name); }
  if (emp.email !== undefined) { fields.push('email = ?'); values.push(emp.email); }
  if (emp.department !== undefined) { fields.push('department = ?'); values.push(emp.department); }
  if (emp.position !== undefined) { fields.push('position = ?'); values.push(emp.position); }
  if (emp.salary !== undefined) { fields.push('salary = ?'); values.push(emp.salary); }
  if (emp.hire_date !== undefined) { fields.push('hire_date = ?'); values.push(emp.hire_date); }
  
  fields.push('updated_at = NOW()');
  values.push(id);
  
  await mysqlPool.execute(
    `UPDATE employees SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  const [rows] = await mysqlPool.query(
    "SELECT id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at FROM employees WHERE id = ?",
    [id]
  );
  const list = rows as Employee[];
  return list.length ? list[0] : null;
}

export async function deleteEmployee(id: number): Promise<void> {
  await mysqlPool.execute("DELETE FROM employees WHERE id = ?", [id]);
}


