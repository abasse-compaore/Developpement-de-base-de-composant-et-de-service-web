<template>
  <div class="dashboard">
    <header class="dashboard-header fade-in">
      <h1>🔄 Employee Synchronization Dashboard</h1>
      <div class="header-actions">
        <button 
          @click="triggerSync" 
          :disabled="syncStatus.status === 'running'"
          class="sync-button"
          :class="{ 'syncing': syncStatus.status === 'running' }"
        >
          <span v-if="syncStatus.status === 'running'">⏳ Syncing...</span>
          <span v-else>🚀 Start Sync</span>
        </button>
      </div>
    </header>

    <div class="dashboard-content">
      <!-- Metrics Section -->
      <section class="metrics-section fade-in">
        <h2>📊 Real-time Metrics</h2>
        <div class="metrics-grid">
          <div class="metric-card slide-in" style="animation-delay: 0.1s">
            <div class="metric-icon">👥</div>
            <div class="metric-value">{{ employees.length }}</div>
            <div class="metric-label">Total Employees</div>
          </div>
          <div class="metric-card slide-in" style="animation-delay: 0.2s">
            <div class="metric-icon">🔄</div>
            <div class="metric-value">{{ syncCount }}</div>
            <div class="metric-label">Sync Operations</div>
          </div>
          <div class="metric-card slide-in" style="animation-delay: 0.3s">
            <div class="metric-icon">✅</div>
            <div class="metric-value">{{ successCount }}</div>
            <div class="metric-label">Successful Syncs</div>
          </div>
          <div class="metric-card slide-in" style="animation-delay: 0.4s">
            <div class="metric-icon">❌</div>
            <div class="metric-value">{{ errorCount }}</div>
            <div class="metric-label">Errors</div>
          </div>
        </div>
      </section>

      <!-- Sync Progress -->
      <section v-if="syncStatus.status === 'running'" class="sync-progress-section fade-in">
        <h2>🔄 Synchronization Progress</h2>
        <div class="progress-container">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${syncStatus.progress}%` }"
            ></div>
          </div>
          <p class="progress-text">{{ syncStatus.progress }}% - {{ syncStatus.message || 'Processing...' }}</p>
        </div>
      </section>

      <!-- Charts Section -->
      <section class="charts-section fade-in">
        <h2>📈 Analytics</h2>
        <div class="charts-grid">
          <div class="chart-card">
            <h3>Department Distribution</h3>
            <LineChart :data="departmentChartData" />
          </div>
          <div class="chart-card">
            <h3>Sync History</h3>
            <BarChart :data="syncHistoryData" />
          </div>
        </div>
      </section>

      <!-- Employees CRUD Section -->
      <section class="employees-section fade-in">
        <div class="section-header">
          <h2>👥 Employees Management</h2>
          <button @click="showAddModal = true" class="add-button">+ Add Employee</button>
        </div>

        <div class="employees-grid">
          <div 
            v-for="(employee, index) in employees" 
            :key="employee.id"
            class="employee-card slide-in"
            :style="{ animationDelay: getAnimationDelay(index) }"
            @click="editEmployee(employee)"
          >
            <div class="employee-header">
              <h3>{{ employee.first_name }} {{ employee.last_name }}</h3>
              <div class="employee-actions">
                <button @click.stop="editEmployee(employee)" class="icon-button">✏️</button>
                <button @click.stop="deleteEmployee(employee.id!)" class="icon-button delete">🗑️</button>
              </div>
            </div>
            <div class="employee-details">
              <p><strong>Email:</strong> {{ employee.email }}</p>
              <p><strong>Department:</strong> {{ employee.department }}</p>
              <p><strong>Position:</strong> {{ employee.position }}</p>
              <p><strong>Salary:</strong> ${{ employee.salary?.toLocaleString() }}</p>
              <p><strong>Hire Date:</strong> {{ formatDate(employee.hire_date) }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || editingEmployee" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h2>{{ editingEmployee ? 'Edit Employee' : 'Add Employee' }}</h2>
        <form @submit.prevent="saveEmployee" class="employee-form">
          <div class="form-group">
            <label>First Name</label>
            <input v-model="formData.first_name" required />
          </div>
          <div class="form-group">
            <label>Last Name</label>
            <input v-model="formData.last_name" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input v-model="formData.email" type="email" required />
          </div>
          <div class="form-group">
            <label>Department</label>
            <input v-model="formData.department" required />
          </div>
          <div class="form-group">
            <label>Position</label>
            <input v-model="formData.position" required />
          </div>
          <div class="form-group">
            <label>Salary</label>
            <input v-model.number="formData.salary" type="number" required />
          </div>
          <div class="form-group">
            <label>Hire Date</label>
            <input v-model="formData.hire_date" type="date" required />
          </div>
          <div class="form-actions">
            <button type="button" @click="closeModal" class="cancel-button">Cancel</button>
            <button type="submit" class="save-button">Save</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { employeeService, syncService, Employee } from '../services/api'
import LineChart from '../components/LineChart.vue'
import BarChart from '../components/BarChart.vue'

const employees = ref<Employee[]>([])
const syncStatus = ref({ status: 'idle' as const, progress: 0 })
const showAddModal = ref(false)
const editingEmployee = ref<Employee | null>(null)
const syncCount = ref(0)
const successCount = ref(0)
const errorCount = ref(0)

const formData = ref({
  first_name: '',
  last_name: '',
  email: '',
  department: '',
  position: '',
  salary: 0,
  hire_date: ''
})

const departmentChartData = computed(() => {
  const deptCounts: Record<string, number> = {}
  employees.value.forEach(emp => {
    deptCounts[emp.department] = (deptCounts[emp.department] || 0) + 1
  })
  return {
    labels: Object.keys(deptCounts),
    datasets: [{
      label: 'Employees per Department',
      data: Object.values(deptCounts),
      backgroundColor: 'rgba(102, 126, 234, 0.6)',
      borderColor: 'rgba(102, 126, 234, 1)',
      borderWidth: 2
    }]
  }
})

const syncHistoryData = computed(() => {
  return {
    labels: ['Today', 'Yesterday', '2 days ago', '3 days ago', '4 days ago'],
    datasets: [{
      label: 'Sync Operations',
      data: [syncCount.value, 5, 3, 7, 4],
      backgroundColor: 'rgba(118, 75, 162, 0.6)',
      borderColor: 'rgba(118, 75, 162, 1)',
      borderWidth: 2
    }]
  }
})

let statusInterval: number | null = null

onMounted(async () => {
  await loadEmployees()
  await loadSyncStatus()
  
  // Poll sync status every 2 seconds
  statusInterval = window.setInterval(async () => {
    if (syncStatus.value.status === 'running') {
      await loadSyncStatus()
    }
  }, 2000)
})

onUnmounted(() => {
  if (statusInterval) {
    clearInterval(statusInterval)
  }
})

async function loadEmployees() {
  try {
    employees.value = await employeeService.getAll()
  } catch (error) {
    console.error('Error loading employees:', error)
  }
}

async function loadSyncStatus() {
  try {
    const status = await syncService.getStatus()
    syncStatus.value = status
    if (status.status === 'success') {
      syncCount.value++
      successCount.value++
      await loadEmployees()
    } else if (status.status === 'error') {
      errorCount.value++
    }
  } catch (error) {
    console.error('Error loading sync status:', error)
  }
}

async function triggerSync() {
  try {
    syncStatus.value = { status: 'running', progress: 0 }
    const result = await syncService.triggerSync()
    syncStatus.value = result
    syncCount.value++
    if (result.status === 'success') {
      successCount.value++
      await loadEmployees()
    } else if (result.status === 'error') {
      errorCount.value++
    }
  } catch (error) {
    console.error('Error triggering sync:', error)
    syncStatus.value = { status: 'error', progress: 0, message: 'Sync failed' }
    errorCount.value++
  }
}

function editEmployee(employee: Employee) {
  editingEmployee.value = employee
  formData.value = {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    department: employee.department,
    position: employee.position,
    salary: employee.salary,
    hire_date: employee.hire_date
  }
}

async function saveEmployee() {
  try {
    if (editingEmployee.value?.id) {
      await employeeService.update(editingEmployee.value.id, formData.value)
    } else {
      await employeeService.create(formData.value)
    }
    closeModal()
    await loadEmployees()
  } catch (error) {
    console.error('Error saving employee:', error)
  }
}

async function deleteEmployee(id: number) {
  if (confirm('Are you sure you want to delete this employee?')) {
    try {
      await employeeService.delete(id)
      await loadEmployees()
    } catch (error) {
      console.error('Error deleting employee:', error)
    }
  }
}

function closeModal() {
  showAddModal.value = false
  editingEmployee.value = null
  formData.value = {
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    position: '',
    salary: 0,
    hire_date: ''
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR')
}

function getAnimationDelay(index: number) {
  return `${index * 0.05}s`
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dashboard-header h1 {
  color: #667eea;
  font-size: 2rem;
}

.sync-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 15px 30px;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.sync-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.6);
}

.sync-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sync-button.syncing {
  animation: pulse 2s infinite;
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.metrics-section,
.charts-section,
.employees-section,
.sync-progress-section {
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.metrics-section h2,
.charts-section h2,
.employees-section h2,
.sync-progress-section h2 {
  color: #667eea;
  margin-bottom: 20px;
  font-size: 1.5rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.metric-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 15px;
  text-align: center;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
  transition: transform 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-5px);
}

.metric-icon {
  font-size: 3rem;
  margin-bottom: 10px;
}

.metric-value {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 5px;
}

.metric-label {
  font-size: 1rem;
  opacity: 0.9;
}

.progress-container {
  margin-top: 20px;
}

.progress-bar {
  width: 100%;
  height: 30px;
  background: #e0e0e0;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
}

.progress-text {
  text-align: center;
  color: #666;
  font-weight: 500;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.chart-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
}

.chart-card h3 {
  color: #667eea;
  margin-bottom: 15px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.add-button {
  background: #667eea;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
}

.add-button:hover {
  background: #5568d3;
  transform: translateY(-2px);
}

.employees-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.employee-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;
}

.employee-card:hover {
  border-color: #667eea;
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.2);
}

.employee-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e0e0e0;
}

.employee-header h3 {
  color: #667eea;
  font-size: 1.2rem;
}

.employee-actions {
  display: flex;
  gap: 10px;
}

.icon-button {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 5px;
  transition: transform 0.2s ease;
}

.icon-button:hover {
  transform: scale(1.2);
}

.icon-button.delete:hover {
  filter: brightness(0.8);
}

.employee-details p {
  margin: 8px 0;
  color: #666;
}

.employee-details strong {
  color: #333;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: white;
  padding: 40px;
  border-radius: 15px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideIn 0.3s ease;
}

.modal-content h2 {
  color: #667eea;
  margin-bottom: 30px;
}

.employee-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: bold;
  color: #333;
}

.form-group input {
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.form-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 20px;
}

.cancel-button,
.save-button {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-button {
  background: #e0e0e0;
  color: #333;
}

.cancel-button:hover {
  background: #d0d0d0;
}

.save-button {
  background: #667eea;
  color: white;
}

.save-button:hover {
  background: #5568d3;
  transform: translateY(-2px);
}
</style>


