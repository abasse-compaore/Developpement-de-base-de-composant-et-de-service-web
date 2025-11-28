const mysql = require('mysql2/promise');
const { Pool } = require('pg');
const { promisify } = require('util');
const { exec } = require('child_process');
const execAsync = promisify(exec);

// Fonction pour normaliser les chaînes de caractères
function normalizeString(str) {
  if (typeof str !== 'string') return str;
  // Remplacer les séquences d'échappement par les caractères correspondants
  return str
    .replace(/Ã©/g, 'é')
    .replace(/Ã¨/g, 'è')
    .replace(/Ãª/g, 'ê')
    .replace(/Ã /g, 'à')
    .replace(/Ã¢/g, 'â')
    .replace(/Ã®/g, 'î')
    .replace(/Ã´/g, 'ô')
    .replace(/Ã¹/g, 'ù')
    .replace(/Ã»/g, 'û')
    .replace(/Ã§/g, 'ç')
    .replace(/Ã«/g, 'ë')
    .replace(/Ã¯/g, 'ï')
    .replace(/Ã¼/g, 'ü')
    .replace(/Ã¶/g, 'ö')
    .replace(/Ã¤/g, 'ä');
}

// Configuration des connexions aux bases de données
const mysqlConfig = {
  host: process.env.MYSQL_HOST || 'mysql',
  port: process.env.MYSQL_PORT || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || 'root',
  database: process.env.MYSQL_DB || 'employees_db',
  charset: 'utf8mb4',
  connectionLimit: 10,
  connectTimeout: 10000,
  waitForConnections: true,
  queueLimit: 0
};

const pgConfig = {
  host: process.env.POSTGRES_HOST || 'postgres',
  port: process.env.POSTGRES_PORT || 5432,
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'employees_db',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  // Forcer l'encodage UTF-8 pour la connexion
  client_encoding: 'UTF8',
  application_name: 'db-sync',
  query_timeout: 10000,
  statement_timeout: 10000,
  // Options supplémentaires pour la gestion des caractères spéciaux
  options: '-c client_encoding=UTF8',
  // Configuration du client pour gérer correctement les caractères spéciaux
  types: {
    getTypeParser: () => (val) => val // Ne pas parser les chaînes de caractères
  }
};

// Fonction pour synchroniser les données
async function syncDatabases() {
  let mysqlConnection;
  let pgPool;

  try {
    // Établir les connexions aux bases de données
    mysqlConnection = await mysql.createConnection(mysqlConfig);
    pgPool = new Pool(pgConfig);

    // 1. Récupérer les employés de MySQL
    const [employees] = await mysqlConnection.query('SELECT * FROM employees');
    
    if (employees.length === 0) {
      console.log('Aucun employé trouvé dans la base de données MySQL');
      return;
    }

    console.log(`Synchronisation de ${employees.length} employés...`);

    // 2. Préparer les données pour l'insertion/la mise à jour dans PostgreSQL
    const client = await pgPool.connect();
    
    try {
      await client.query('BEGIN');
      
      // 3. Vider la table des employés dans PostgreSQL (ou faire une mise à jour incrémentielle)
      await client.query('TRUNCATE TABLE employees CASCADE');
      
      // 4. Insérer les employés dans PostgreSQL
      for (const emp of employees) {
        try {
          console.log('Traitement de l\'employé:', emp.id, emp.first_name, emp.last_name);
          
          // Vérifier que tous les champs obligatoires sont présents
          if (!emp.department) {
            console.warn(`Avertissement: Le département est manquant pour l'employé ${emp.id} - ${emp.first_name} ${emp.last_name}`);
            emp.department = 'Non spécifié';
          }
          
          // Normaliser les chaînes de caractères
          const normalizedEmp = {
            id: emp.id,
            first_name: normalizeString(emp.first_name),
            last_name: normalizeString(emp.last_name),
            email: normalizeString(emp.email),
            department: normalizeString(emp.department || 'Non spécifié'),
            position: normalizeString(emp.position || 'Non spécifié'),
            salary: emp.salary || 0,
            hire_date: emp.hire_date || new Date().toISOString().split('T')[0]
          };
          
          await client.query(
            `INSERT INTO employees (id, first_name, last_name, email, department, position, salary, hire_date, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
              normalizedEmp.id,
              normalizedEmp.first_name,
              normalizedEmp.last_name,
              normalizedEmp.email,
              normalizedEmp.department,
              normalizedEmp.position,
              normalizedEmp.salary,
              normalizedEmp.hire_date,
              new Date(),
              new Date()
            ]
          );
          console.log(`Employé ${emp.id} synchronisé avec succès`);
        } catch (error) {
          console.error(`Erreur lors de la synchronisation de l'employé ${emp.id}:`, error);
          throw error; // Propager l'erreur pour déclencher le rollback
        }
      }
      
      await client.query('COMMIT');
      console.log('Synchronisation des employés terminée avec succès');
      
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Erreur lors de la synchronisation:', error);
      throw error;
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error('Erreur de connexion aux bases de données:', error);
    throw error;
  } finally {
    // Fermer les connexions
    if (mysqlConnection) await mysqlConnection.end();
    if (pgPool) await pgPool.end();
  }
}

// Permettre d'exécuter le script directement
if (require.main === module) {
  syncDatabases()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { syncDatabases };
