-- ============================================================================
-- FIX PAYMENT REMINDERS RLS POLICIES
-- ============================================================================
-- This script specifically fixes the RLS policies for invoices and payments
-- tables to allow authenticated staff users to access payment reminder data
-- ============================================================================

-- ============================================================================
-- HELPER FUNCTION: Check if user is staff (if not already exists)
-- ============================================================================
CREATE OR REPLACE FUNCTION is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN roles r ON r.id = up.role_id
    WHERE up.id = auth.uid()
    AND r.name != 'non-staff'
  )
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================================================
-- INVOICES TABLE - Enable RLS and Create Policies
-- ============================================================================

-- Enable RLS if not already enabled
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "staff_read_invoices" ON invoices;
DROP POLICY IF EXISTS "staff_manage_invoices" ON invoices;
DROP POLICY IF EXISTS "authenticated_read_invoices" ON invoices;
DROP POLICY IF EXISTS "service_role_invoices" ON invoices;

-- Allow all authenticated staff to read invoices
CREATE POLICY "staff_read_invoices" 
ON invoices FOR SELECT 
TO authenticated 
USING (is_staff());

-- Allow staff to insert/update/delete invoices
CREATE POLICY "staff_manage_invoices" 
ON invoices FOR ALL 
TO authenticated 
USING (is_staff())
WITH CHECK (is_staff());

-- Allow service role full access (for server-side operations)
CREATE POLICY "service_role_invoices" 
ON invoices FOR ALL 
TO service_role 
USING (true)
WITH CHECK (true);

-- ============================================================================
-- PAYMENTS TABLE - Enable RLS and Create Policies
-- ============================================================================

-- Enable RLS if not already enabled
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "staff_read_payments" ON payments;
DROP POLICY IF EXISTS "staff_manage_payments" ON payments;
DROP POLICY IF EXISTS "authenticated_read_payments" ON payments;
DROP POLICY IF EXISTS "service_role_payments" ON payments;

-- Allow all authenticated staff to read payments
CREATE POLICY "staff_read_payments" 
ON payments FOR SELECT 
TO authenticated 
USING (is_staff());

-- Allow staff to insert/update/delete payments
CREATE POLICY "staff_manage_payments" 
ON payments FOR ALL 
TO authenticated 
USING (is_staff())
WITH CHECK (is_staff());

-- Allow service role full access (for server-side operations)
CREATE POLICY "service_role_payments" 
ON payments FOR ALL 
TO service_role 
USING (true)
WITH CHECK (true);

-- ============================================================================
-- CLIENTS TABLE - Ensure RLS policies exist
-- ============================================================================

-- Enable RLS if not already enabled
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "staff_read_clients" ON clients;
DROP POLICY IF EXISTS "authenticated_read_clients" ON clients;
DROP POLICY IF EXISTS "service_role_clients" ON clients;

-- Allow all authenticated users to read clients
CREATE POLICY "authenticated_read_clients" 
ON clients FOR SELECT 
TO authenticated 
USING (true);

-- Allow service role full access
CREATE POLICY "service_role_clients" 
ON clients FOR ALL 
TO service_role 
USING (true)
WITH CHECK (true);

-- ============================================================================
-- PEST_CONTROL_ESTIMATES TABLE - Ensure RLS policies exist
-- ============================================================================

-- Enable RLS if not already enabled
ALTER TABLE pest_control_estimates ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "staff_read_estimates" ON pest_control_estimates;
DROP POLICY IF EXISTS "staff_manage_estimates" ON pest_control_estimates;
DROP POLICY IF EXISTS "service_role_estimates" ON pest_control_estimates;

-- Allow all authenticated staff to read estimates
CREATE POLICY "staff_read_estimates" 
ON pest_control_estimates FOR SELECT 
TO authenticated 
USING (is_staff());

-- Allow staff to manage estimates
CREATE POLICY "staff_manage_estimates" 
ON pest_control_estimates FOR ALL 
TO authenticated 
USING (is_staff())
WITH CHECK (is_staff());

-- Allow service role full access
CREATE POLICY "service_role_estimates" 
ON pest_control_estimates FOR ALL 
TO service_role 
USING (true)
WITH CHECK (true);

-- ============================================================================
-- VERIFICATION - Check that policies are created
-- ============================================================================

SELECT 
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE schemaname = 'public'
AND tablename IN ('invoices', 'payments', 'clients', 'pest_control_estimates')
ORDER BY tablename, policyname;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '✅ Payment reminders RLS policies have been successfully configured!';
    RAISE NOTICE 'Tables updated: invoices, payments, clients, pest_control_estimates';
    RAISE NOTICE 'You can now use the payment reminders feature.';
END $$;
