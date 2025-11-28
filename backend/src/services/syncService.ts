import { createConnection, Connection } from 'mysql2/promise';
import { Pool } from 'pg';
import { config } from '../config';

export class SyncService {
  private mysqlConnection: Connection | null = null;
  private pgPool: Pool;

  constructor() {
    // Configuration de la connexion PostgreSQL
    this.pgPool = new Pool({
      host: config.postgres.host,
      port: config.postgres.port,
      user: config.postgres.user,
      password: config.postgres.password,
      database: config.postgres.database,
    });
  }

  async initialize() {
    // Connexion à MySQL
    this.mysqlConnection = await createConnection({
      host: config.mysql.host,
      port: config.mysql.port,
      user: config.mysql.user,
      password: config.mysql.password,
      database: config.mysql.database,
    });
  }

  async syncEmployees() {
    if (!this.mysqlConnection) {
      throw new Error('MySQL connection not initialized');
    }

    // Récupérer les employés depuis MySQL
    const [rows] = await this.mysqlConnection.query('SELECT * FROM employees');
    const employees = rows as any[];

    const client = await this.pgPool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Vider la table PostgreSQL
      await client.query('TRUNCATE TABLE employees');
      
      // Insérer les données dans PostgreSQL
      for (const emp of employees) {
        await client.query(
          `INSERT INTO employees (
            id, first_name, last_name, email, 
            department, position, salary, hire_date, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            emp.id, 
            emp.first_name, 
            emp.last_name, 
            emp.email,
            emp.department,
            emp.position,
            emp.salary,
            emp.hire_date,
            emp.created_at || new Date(),
            emp.updated_at || new Date()
          ]
        );
      }
      
      await client.query('COMMIT');
      return { 
        success: true, 
        synced: employees.length,
        message: `Synchronisation réussie de ${employees.length} employés`
      };
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Erreur lors de la synchronisation:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async close() {
    if (this.mysqlConnection) {
      await this.mysqlConnection.end();
    }
    await this.pgPool.end();
  }
}

// Fonction utilitaire pour exécuter la synchronisation
export async function runSync() {
  const syncService = new SyncService();
  try {
    await syncService.initialize();
    const result = await syncService.syncEmployees();
    console.log('Synchronisation terminée avec succès:', result);
    return result;
  } catch (error) {
    console.error('Échec de la synchronisation:', error);
    throw error;
  } finally {
    await syncService.close();
  }
}

// Exécuter la synchronisation si ce fichier est exécuté directement
if (require.main === module) {
  runSync().catch(console.error);
}
