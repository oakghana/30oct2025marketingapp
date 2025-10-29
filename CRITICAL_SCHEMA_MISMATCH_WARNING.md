# ⚠️ CRITICAL: Database Schema Mismatch Detected

## Problem Summary

Your actual Supabase database schema **does NOT match** the setup scripts in this repository. This is causing SQL execution errors.

## Errors You May See

```sql
ERROR: 42703: column 'request_number' of relation 'pest_requests' does not exist
ERROR: 42804: foreign key constraint...uuid and integer are of incompatible types
```

## Root Cause

The setup scripts define:
```sql
-- Script 01-create-users-and-roles.sql
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ...
);
```

But your actual database has:
```sql
-- Your actual Supabase database
CREATE TABLE locations (
  id INTEGER PRIMARY KEY,  -- or SERIAL, or BIGINT
  ...
);
```

## Impact on Scripts

### Script 26: ❌ WILL FAIL
```sql
-- Current line 14 in Script 26:
ADD COLUMN IF NOT EXISTS assigned_location_id UUID REFERENCES locations(id)
-- ERROR: uuid and integer are of incompatible types
```

**Fix Required**: Change `UUID` to `INTEGER` (or whatever type your locations.id actually is)

### Script 28: ✅ FIXED
- Removed all `request_number` references
- Made location queries flexible with LIKE patterns
- Should now work with your schema

## Before Running Any Scripts

### Step 1: Check Your Actual Schema

Run this in Supabase SQL Editor:

```sql
-- Check locations table ID type
SELECT 
  column_name, 
  data_type, 
  udt_name 
FROM information_schema.columns 
WHERE table_name = 'locations' 
AND column_name = 'id';

-- Check if request_number exists
SELECT 
  column_name,
  data_type
FROM information_schema.columns 
WHERE table_name = 'pest_requests' 
AND column_name = 'request_number';

-- Check all columns in pest_requests
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'pest_requests'
ORDER BY ordinal_position;
```

### Step 2: Fix Script 26 Based on Results

**If locations.id is INTEGER:**
```sql
-- Change line 14 from:
ADD COLUMN IF NOT EXISTS assigned_location_id UUID REFERENCES locations(id),

-- To:
ADD COLUMN IF NOT EXISTS assigned_location_id INTEGER REFERENCES locations(id),
```

**If locations.id is BIGINT:**
```sql
ADD COLUMN IF NOT EXISTS assigned_location_id BIGINT REFERENCES locations(id),
```

**If locations.id is SERIAL:**
```sql
ADD COLUMN IF NOT EXISTS assigned_location_id INTEGER REFERENCES locations(id),
```

### Step 3: Update Script 26 Comments

Also update line 64:
```sql
-- Change from:
RAISE NOTICE '  - assigned_location_id (UUID FK to locations)';

-- To:
RAISE NOTICE '  - assigned_location_id (INTEGER FK to locations)';
-- (or whatever type you used)
```

## Execution Order (After Fixing)

1. **Fix Script 26** - Change UUID to match your actual locations.id type
2. **Run Script 26** - Add the new columns
3. **Run Script 27** (Optional) - Repopulate clients
4. **Run Script 28** - Insert sample data (already fixed for schema compatibility)

## Why This Happened

You likely:
- Ran different initial setup scripts than those in this repo
- Manually created tables in Supabase
- Used a different database initialization process
- Modified the schema after initial setup

This is **completely fine** - we just need to adapt the scripts to match your actual schema.

## Need Help?

If you're unsure about your schema:

1. Run the query in Step 1 above
2. Share the results
3. I can create a custom version of Script 26 for your exact schema

## Status of Other Scripts

- ✅ **Script 27** (Clients): Independent, works with any schema
- ✅ **Script 28** (Sample Data): Fixed to work without request_number
- ⚠️ **Script 26** (Non-Staff Columns): **NEEDS TYPE FIX BEFORE RUNNING**

---

**Last Updated**: After fixing Script 28 for schema compatibility
