-- Création de la base de données (déjà créée par MYSQL_DATABASE)
USE employees_db;

-- Création de la table employees
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  department VARCHAR(100) NOT NULL,
  position VARCHAR(100) NOT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  hire_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_department (department),
  INDEX idx_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insertion de données de test
INSERT INTO employees (first_name, last_name, email, department, position, salary, hire_date) VALUES
('Jean', 'Dupont', 'jean.dupont@example.com', 'IT', 'Développeur Senior', 75000.00, '2020-01-15'),
('Marie', 'Martin', 'marie.martin@example.com', 'HR', 'Responsable RH', 65000.00, '2019-03-20'),
('Pierre', 'Bernard', 'pierre.bernard@example.com', 'Finance', 'Comptable', 55000.00, '2021-06-10'),
('Sophie', 'Dubois', 'sophie.dubois@example.com', 'IT', 'Développeuse', 70000.00, '2020-09-05'),
('Luc', 'Moreau', 'luc.moreau@example.com', 'Marketing', 'Chef de Projet', 60000.00, '2021-02-14');


