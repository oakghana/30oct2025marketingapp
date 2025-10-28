-- =====================================================
-- QCC Marketing App - Add Non-Client Pest Request Fields
-- Script 26: Add additional fields for non-client pest requests
-- =====================================================

-- Add new fields to pest_requests table for non-client users
ALTER TABLE pest_requests
ADD COLUMN IF NOT EXISTS requester_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS facility_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS number_of_rooms INTEGER,
ADD COLUMN IF NOT EXISTS custom_location_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS gps_latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS gps_longitude DECIMAL(11, 8);

-- Add comments to document the new fields
COMMENT ON COLUMN pest_requests.requester_email IS 'Email address for non-client/non-staff users who submit pest requests';
COMMENT ON COLUMN pest_requests.facility_type IS 'Type of facility: residential, commercial, industrial, agricultural, etc.';
COMMENT ON COLUMN pest_requests.number_of_rooms IS 'Number of rooms in the facility (for residential/commercial properties)';
COMMENT ON COLUMN pest_requests.custom_location_name IS 'Custom location name for non-client users (since they are not tied to existing locations)';
COMMENT ON COLUMN pest_requests.gps_latitude IS 'GPS latitude coordinate of the facility location';
COMMENT ON COLUMN pest_requests.gps_longitude IS 'GPS longitude coordinate of the facility location';

-- Create index for email lookups
CREATE INDEX IF NOT EXISTS idx_pest_requests_requester_email ON pest_requests(requester_email);

-- Create index for facility type filtering
CREATE INDEX IF NOT EXISTS idx_pest_requests_facility_type ON pest_requests(facility_type);

COMMENT ON TABLE pest_requests IS 'Pest control service requests from both staff and non-client users. Staff users link to location_id, non-clients provide custom_location_name and GPS coordinates.';

-- Display success message
DO $$
BEGIN
  RAISE NOTICE 'Successfully added non-client pest request fields:';
  RAISE NOTICE '  - requester_email (VARCHAR)';
  RAISE NOTICE '  - facility_type (VARCHAR)';
  RAISE NOTICE '  - number_of_rooms (INTEGER)';
  RAISE NOTICE '  - custom_location_name (VARCHAR)';
  RAISE NOTICE '  - gps_latitude (DECIMAL)';
  RAISE NOTICE '  - gps_longitude (DECIMAL)';
  RAISE NOTICE 'Indexes created for email and facility_type lookups';
END $$;
