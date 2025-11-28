import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// Configuration de base de l'API
const runtimeBase = '/api';

const api = axios.create({
  baseURL: runtimeBase,
  withCredentials: false,
  timeout: 30000, // 30 secondes de timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
    'Expires': '0',
  }
});

// Intercepteur de requête
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Vous pouvez ajouter un token d'authentification ici si nécessaire
    // const token = localStorage.getItem('auth_token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Gestion des erreurs globales
    if (error.response) {
      // Erreurs 4xx/5xx
      console.error('Erreur API:', error.response.status, error.response.data);
      
      // Gestion spécifique des erreurs d'authentification
      if (error.response.status === 401) {
        // Rediriger vers la page de connexion ou rafraîchir le token
        console.error('Non authentifié, redirection vers la page de connexion...');
        // window.location.href = '/login';
      }
      
      // Gestion spécifique des erreurs de validation
      if (error.response.status === 422) {
        // Les erreurs de validation contiennent souvent des détails utiles
        console.error('Erreurs de validation:', error.response.data);
      }
    } else if (error.request) {
      // La requête a été faite mais aucune réponse n'a été reçue
      console.error('Pas de réponse du serveur:', error.request);
    } else {
      // Une erreur s'est produite lors de la configuration de la requête
      console.error('Erreur de configuration de la requête:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export interface Employee {
  id?: number
  first_name: string
  last_name: string
  email: string
  department: string
  position: string
  salary: number
  hire_date: string
  created_at?: string
  updated_at?: string
}

export interface SyncStatus {
  status: 'idle' | 'running' | 'success' | 'error'
  progress: number
  message?: string
  lastSync?: string
}

export const employeeService = {
  async getAll(): Promise<Employee[]> {
    const response = await api.get<Employee[]>('/employees')
    return response.data
  },

  async getById(id: number): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/${id}`)
    return response.data
  },

  async create(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
    const response = await api.post<Employee>('/employees', employee)
    return response.data
  },

  async update(id: number, employee: Partial<Employee>): Promise<Employee> {
    const response = await api.put<Employee>(`/employees/${id}`, employee)
    return response.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/employees/${id}`)
  }
}

export const syncService = {
  async triggerSync(): Promise<SyncStatus> {
    const response = await api.post<SyncStatus>('/sync/trigger')
    return response.data
  },

  async getStatus(): Promise<SyncStatus> {
    const response = await api.get<SyncStatus>('/sync/status')
    return response.data
  }
}

export const metricsService = {
  async getMetrics(): Promise<any> {
    const response = await api.get('/metrics')
    return response.data
  }
}

export default api


