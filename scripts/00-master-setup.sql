-- =====================================================
-- QCC Marketing App - Complete Master Setup Script
-- Run this single script to set up the entire database
-- =====================================================

-- =====================================================
-- STEP 0: THOROUGH CLEANUP
-- =====================================================

-- Disable triggers temporarily
SET session_replication_role = 'replica';

-- Drop all views first
DROP VIEW IF EXISTS estimates CASCADE;

-- Drop all tables in reverse dependency order
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS payment_receipts CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS invoice_line_items CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS estimate_line_items CASCADE;
DROP TABLE IF EXISTS estimates_table CASCADE;
DROP TABLE IF EXISTS card_requests CASCADE;
DROP TABLE IF EXISTS hotel_requests CASCADE;
DROP TABLE IF EXISTS flight_requests CASCADE;
DROP TABLE IF EXISTS meeting_requests CASCADE;
DROP TABLE IF EXISTS meetings CASCADE;
DROP TABLE IF EXISTS pest_requests CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS payment_terms CASCADE;
DROP TABLE IF EXISTS pest_services CASCADE;
DROP TABLE IF EXISTS ranks CASCADE;
DROP TABLE IF EXISTS chemicals CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- Drop any remaining types
DROP TYPE IF EXISTS payment_terms CASCADE;
DROP TYPE IF EXISTS user_type CASCADE;
DROP TYPE IF EXISTS location_type CASCADE;
DROP TYPE IF EXISTS request_status CASCADE;

-- Re-enable triggers
SET session_replication_role = 'origin';

-- =====================================================
-- STEP 1: CREATE ROLES AND USERS TABLES
-- =====================================================

-- Create roles table
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create permissions table
CREATE TABLE permissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create role_permissions junction table
CREATE TABLE role_permissions (
  role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- Create departments table
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create locations table
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50) CHECK (type IN ('head_office', 'regional', 'branch')),
  region VARCHAR(100),
  gps_code VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  staff_number VARCHAR(50),
  role_id INTEGER REFERENCES roles(id),
  department_id INTEGER REFERENCES departments(id),
  location_id INTEGER REFERENCES locations(id),
  rank VARCHAR(100),
  user_type VARCHAR(20) CHECK (user_type IN ('staff', 'non-staff')) DEFAULT 'staff',
  head_of_department_id UUID REFERENCES user_profiles(id),
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- STEP 2: CREATE LOOKUP TABLES
-- =====================================================

CREATE TABLE chemicals (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) UNIQUE NOT NULL,
  unit_of_measure VARCHAR(50),
  rate_per_unit DECIMAL(10, 2),
  category VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ranks (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  level INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pest_services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(100),
  default_rate DECIMAL(10, 2),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payment_terms (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  days INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  location_id INTEGER REFERENCES locations(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- STEP 3: CREATE REQUEST TABLES
-- =====================================================

CREATE TABLE pest_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,
  client_id INTEGER REFERENCES clients(id),
  client_name VARCHAR(255),
  client_contact VARCHAR(255),
  client_phone VARCHAR(20),
  client_email VARCHAR(255),
  service_location TEXT,
  pest_service_id INTEGER REFERENCES pest_services(id),
  service_description TEXT,
  requested_by UUID REFERENCES user_profiles(id),
  assigned_to UUID REFERENCES user_profiles(id),
  status VARCHAR(50) DEFAULT 'pending',
  priority VARCHAR(20) DEFAULT 'normal',
  scheduled_date DATE,
  completed_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE meeting_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  meeting_date DATE NOT NULL,
  meeting_time TIME,
  location TEXT,
  requested_by UUID REFERENCES user_profiles(id),
  status VARCHAR(50) DEFAULT 'pending',
  attendees TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE flight_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,
  passenger_name VARCHAR(255) NOT NULL,
  departure_city VARCHAR(100),
  arrival_city VARCHAR(100),
  departure_date DATE,
  return_date DATE,
  flight_class VARCHAR(50),
  requested_by UUID REFERENCES user_profiles(id),
  status VARCHAR(50) DEFAULT 'pending',
  estimated_cost DECIMAL(10, 2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hotel_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,
  guest_name VARCHAR(255) NOT NULL,
  hotel_name VARCHAR(255),
  city VARCHAR(100),
  check_in_date DATE,
  check_out_date DATE,
  room_type VARCHAR(50),
  requested_by UUID REFERENCES user_profiles(id),
  status VARCHAR(50) DEFAULT 'pending',
  estimated_cost DECIMAL(10, 2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE card_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number VARCHAR(50) UNIQUE NOT NULL,
  card_type VARCHAR(100) NOT NULL,
  purpose TEXT,
  requested_amount DECIMAL(10, 2),
  requested_by UUID REFERENCES user_profiles(id),
  status VARCHAR(50) DEFAULT 'pending',
  approved_amount DECIMAL(10, 2),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- STEP 4: CREATE FINANCIAL TABLES
-- =====================================================

CREATE TABLE estimates_table (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_number VARCHAR(50) UNIQUE NOT NULL,
  pest_request_id UUID REFERENCES pest_requests(id),
  client_id INTEGER REFERENCES clients(id),
  client_name VARCHAR(255),
  service_description TEXT,
  subtotal DECIMAL(10, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  total_amount DECIMAL(10, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'draft',
  valid_until DATE,
  prepared_by UUID REFERENCES user_profiles(id),
  approved_by UUID REFERENCES user_profiles(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE estimate_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id UUID REFERENCES estimates_table(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity DECIMAL(10, 2) DEFAULT 1,
  unit_price DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  estimate_id UUID REFERENCES estimates_table(id),
  pest_request_id UUID REFERENCES pest_requests(id),
  client_id INTEGER REFERENCES clients(id),
  client_name VARCHAR(255),
  invoice_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  payment_terms_id INTEGER REFERENCES payment_terms(id),
  subtotal DECIMAL(10, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  total_amount DECIMAL(10, 2) DEFAULT 0,
  amount_paid DECIMAL(10, 2) DEFAULT 0,
  balance_due DECIMAL(10, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'unpaid',
  prepared_by UUID REFERENCES user_profiles(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invoice_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity DECIMAL(10, 2) DEFAULT 1,
  unit_price DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_number VARCHAR(50) UNIQUE NOT NULL,
  invoice_id UUID REFERENCES invoices(id),
  client_id INTEGER REFERENCES clients(id),
  payment_date DATE DEFAULT CURRENT_DATE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50),
  reference_number VARCHAR(100),
  status VARCHAR(50) DEFAULT 'completed',
  received_by UUID REFERENCES user_profiles(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payment_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_number VARCHAR(50) UNIQUE NOT NULL,
  payment_id UUID REFERENCES payments(id),
  issued_date DATE DEFAULT CURRENT_DATE,
  issued_by UUID REFERENCES user_profiles(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- STEP 5: CREATE AUDIT AND NOTIFICATION TABLES
-- =====================================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100),
  record_id VARCHAR(100),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id),
  title VARCHAR(255) NOT NULL,
  message TEXT,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  link VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- STEP 6: CREATE INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX idx_pest_requests_status ON pest_requests(status);
CREATE INDEX idx_pest_requests_client ON pest_requests(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_user_profiles_email ON user_profiles(email);
CREATE INDEX idx_user_profiles_role ON user_profiles(role_id);

-- =====================================================
-- STEP 7: INSERT INITIAL DATA
-- =====================================================

-- Insert roles
INSERT INTO roles (name, display_name, description) VALUES
  ('admin', 'Administrator', 'System administrator with full access'),
  ('director', 'Director', 'Executive director with approval authority'),
  ('hod', 'Head of Department', 'Department head with approval authority'),
  ('marketing-head', 'Marketing Head Office', 'Marketing head office with full marketing access'),
  ('marketing-regional', 'Marketing Regional', 'Regional marketing staff'),
  ('regional-account', 'Regional Account', 'Regional accounts staff'),
  ('accounts', 'Accounts', 'Accounts department staff'),
  ('staff', 'Staff', 'General staff member'),
  ('client', 'Client', 'External client');

-- Insert departments
INSERT INTO departments (name, description) VALUES
  ('Marketing', 'Marketing Department'),
  ('Accounts', 'Accounts Department'),
  ('Operations', 'Operations Department'),
  ('Administration', 'Administration Department'),
  ('IT', 'Information Technology Department');

-- Insert locations
INSERT INTO locations (name, type, region, gps_code) VALUES
  ('Head Office - Accra', 'head_office', 'Greater Accra', 'GA-105-8378'),
  ('Kumasi Regional Office', 'regional', 'Ashanti', 'AK-234-5671'),
  ('Takoradi Regional Office', 'regional', 'Western', 'WR-456-7823'),
  ('Tamale Regional Office', 'regional', 'Northern', 'NR-789-1234'),
  ('Cape Coast Regional Office', 'regional', 'Central', 'CR-345-6789');

-- Insert payment terms
INSERT INTO payment_terms (name, description, days) VALUES
  ('Immediate', 'Payment due immediately', 0),
  ('Net 7', 'Payment due within 7 days', 7),
  ('Net 14', 'Payment due within 14 days', 14),
  ('Net 30', 'Payment due within 30 days', 30),
  ('Net 60', 'Payment due within 60 days', 60),
  ('Cheque', 'Payment by cheque', 0),
  ('Bank Transfer', 'Payment by bank transfer', 0);

-- Insert chemicals
INSERT INTO chemicals (name, unit_of_measure, rate_per_unit, category, is_active) VALUES
  ('Natural Pyrethrum', 'Liters', 120.00, 'Insecticide', true),
  ('NIMOZINE', 'Liters', 40.00, 'Insecticide', true),
  ('ANTI SNAKE CONCENTRATE', 'Liters', 99.99, 'Repellent', true),
  ('AGRO POWER', 'Liters', 83.00, 'Insecticide', true),
  ('BARAKI', 'Kg', 45.00, 'Rodenticide', true),
  ('Delta Ulv Fogger (Oil Base)', 'Liters', 0.09, 'Insecticide', true);

-- Insert ranks
INSERT INTO ranks (name, level, is_active) VALUES
  ('Junior Officer', 1, true),
  ('Officer', 2, true),
  ('Senior Officer', 3, true),
  ('Principal Officer', 4, true),
  ('Assistant Manager', 5, true),
  ('Manager', 6, true),
  ('Senior Manager', 7, true),
  ('Director', 8, true);

-- Insert pest services
INSERT INTO pest_services (name, category, default_rate, is_active) VALUES
  ('Insect Control (Mosquitoes, Cockroaches, Termites, Ants, Flies Etc) SPRAYING', 'Pest Control', 120.00, true),
  ('Rodent Control', 'Pest Control', 150.00, true),
  ('Fumigation Services', 'Pest Control', 200.00, true),
  ('Snake Repellent Application', 'Pest Control', 99.99, true),
  ('General Pest Inspection', 'Inspection', 50.00, true);

-- Insert test administrator
INSERT INTO user_profiles (
  email,
  full_name,
  phone,
  role_id,
  department_id,
  location_id,
  user_type,
  is_active
) VALUES (
  'ohemengappiah@qccgh.com',
  'Ohemeng Appiah',
  '+233-XX-XXX-XXXX',
  (SELECT id FROM roles WHERE name = 'admin' LIMIT 1),
  (SELECT id FROM departments WHERE name = 'Administration' LIMIT 1),
  (SELECT id FROM locations WHERE name = 'Head Office - Accra' LIMIT 1),
  'staff',
  true
);

-- =====================================================
-- SETUP COMPLETE
-- =====================================================
-- Next steps:
-- 1. Run script 08-setup-rls-policies.sql to enable Row Level Security
-- 2. Visit /setup-users to create Supabase Auth users
-- 3. Login with: ohemengappiah@qccgh.com / ghana
-- =====================================================
