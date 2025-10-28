# Implementation Status & Next Steps

## ✅ Completed Work (Committed to 2branch)

### 1. Non-Staff Pest Request System
- **Form**: Conditional fields for non-staff users (email, facility details, GPS, location selection)
- **API**: POST endpoint accepts all non-staff fields
- **Routing**: Requests assigned to selected regional office
- **Claiming**: Regional marketing can claim/release requests
- **Permissions**: Head office views all, regional only their location
- **Badge Notifications**: API endpoint to count unclaimed requests

### 2. Database Schema
- **SQL Migration**: `scripts/26-add-non-client-pest-request-fields.sql`
- **New Columns** (10 total):
  - `requester_email`, `facility_type`, `number_of_rooms`
  - `custom_location_name`, `gps_latitude`, `gps_longitude`
  - `assigned_location_id`, `claimed_by`, `claimed_at`, `is_from_non_staff`
- **Indexes**: Added for performance on email, facility_type, assignment, claiming

### 3. API Endpoints
- `POST /api/pest-requests` - Create with non-staff fields
- `GET /api/pest-requests` - Filtered by role and location
- `GET /api/pest-requests/non-staff-count` - Badge notification counts
- `PATCH /api/pest-requests/[id]/claim` - Claim/release actions
- Fixed FK relationships in `/api/pest-control-estimates`

### 4. Frontend Components
- `components/requests/pest-control-form.tsx` - Conditional rendering
- `app/dashboard/pest-requests/[id]/page.tsx` - Claim buttons + non-staff info display
- Graceful handling of missing database columns

### 5. Documentation
- **NON_STAFF_REQUEST_SYSTEM.md** - Complete system overview
- **DATABASE_MIGRATION_REQUIRED.md** - Step-by-step migration guide

## ⚠️ CRITICAL: Database Migration Required

**The application will NOT work properly until you run the SQL migration in Supabase!**

See `DATABASE_MIGRATION_REQUIRED.md` for detailed instructions.

## 🔄 Remaining Work (From User Request)

### 1. Role-Based Sidebar Menus
**Issue**: Head office marketing shouldn't see approvals
- [ ] Update `components/dashboard-layout.tsx`
- [ ] Remove "Approvals" menu from `marketing-head-office` role
- [ ] Keep "Approvals" only for `marketing-head` role
- [ ] Show "Assignment" menu for head of marketing

### 2. Task Assignment System
**Requirement**: Head of marketing assigns tasks to teams
- [ ] Create assignment UI for estimates (assign marketing teams)
- [ ] Create assignment UI for pest requests (assign field teams)
- [ ] Create assignment UI for meetings, flights, hotels, cards
- [ ] Add "Assign" button to each request type
- [ ] API endpoint: `PATCH /api/[resource]/[id]/assign`
- [ ] Track assignee and assignment date

### 3. PDF Report Generation
**Requirements**: Generate printable reports for all request types

#### A. Meeting Request Report
- [ ] PDF template matching sample format
- [ ] Fields: From, To, Protocol Service type, Number of persons, Date/time
- [ ] Signature and name fields
- [ ] API endpoint: `GET /api/meeting-requests/[id]/pdf`

#### B. Flight Request Report
- [ ] PDF template with QCC header
- [ ] Fields: Name, Rank, Contact, Email, Destination, Dates, Purpose, Office Use
- [ ] Approval signatures section
- [ ] API endpoint: `GET /api/flight-requests/[id]/pdf`

#### C. Estimate/Disinfection Services Report
- [ ] PDF matching sample format with QCC logo
- [ ] Fields: Region, Client name, Service type checkboxes
- [ ] Table: Location, Application, Chemical, Rate, Amount
- [ ] Calculations: Subtotal, Discount, Tax breakdown, Total inclusive
- [ ] Team info and validity period
- [ ] API endpoint: `GET /api/pest-control-estimates/[id]/pdf`

#### D. Non-Staff Pest Request Report
- [ ] PDF template with QCC header and logo
- [ ] Fields: Full name, Facilities, Location
- [ ] Service types (checkboxes for insect control, reptile control)
- [ ] Date/time service required
- [ ] Contact information
- [ ] Office use section with signatures
- [ ] API endpoint: `GET /api/pest-requests/[id]/pdf` (non-staff only)

#### E. Hotel & Card Request Reports
- [ ] Similar format to flight requests
- [ ] Specific fields for each request type
- [ ] API endpoints for each

### 4. Non-Staff Tracking Dashboard
**Requirement**: Full workflow visibility for non-staff users

- [ ] Create `/dashboard/my-requests` page for non-staff users
- [ ] Show request status timeline:
  * ✅ Request Submitted
  * 🔄 Marketing Processing (show assigned team)
  * 📄 Estimate Created (show estimate details, download button)
  * 💰 Invoice Generated (show invoice details, download button)
  * 💳 Payment Recorded
  * 📧 Payment Reminder (if applicable)
- [ ] Visual progress indicator (stepper/timeline component)
- [ ] Download PDF buttons at each stage
- [ ] Email notifications at each status change

### 5. Update Navigation
- [ ] Add "My Requests" link for non-staff users
- [ ] Badge notification on "Pest Requests" for regional marketing
- [ ] Integrate `/api/pest-requests/non-staff-count` for badge

## 📋 Implementation Priority

### Phase 1: Critical Fixes (Do First)
1. ✅ Run SQL migration in Supabase
2. Fix role-based sidebar menus
3. Test non-staff request submission

### Phase 2: Assignment System
1. Head of marketing assignment UI
2. Assignment API endpoints
3. Assignment notifications

### Phase 3: PDF Reports
1. Non-staff pest request PDF (highest priority per user)
2. Estimate/disinfection PDF
3. Meeting request PDF
4. Flight, hotel, card PDFs

### Phase 4: Tracking Dashboard
1. Non-staff tracking page
2. Status timeline component
3. Email notifications

## 🎯 Quick Win: PDF for Non-Staff Pest Requests

Based on the sample image provided, this is the format needed:

```
QUALITY CONTROL COMPANY LIMITED
(COCOBOD)
ACCRA

APPLICATION FOR PEST CONTROL SERVICES
[NON-STAFF]

1. Full Name: [NATIONALISMA]
2. Facilities To Be Treated: [Compound]
3. Location: [ACCRA]

3. TYPE OF SERVICE REQUIRED
i. Insect Control
ii. Reptile Control (Snakes)
iii.
iv.

4. (a) DATE AND TIME SERVICE REQUIRED
   (b) Signature of Applicant: ................
       DATE: 2025-10-23
       Telephone number: 0541139688

OFFICE USE
RECOMMENDED BY: ................
(Marketing Manager/LG/Reg/QC/MD/CM)

5. Approved BY: ................
(M/D/DMD/DD-HNO/CM)

ACTION TAKEN BY: ................
(QUALITY CONTROL OFFICER)
```

This should be implemented first as it directly addresses the user's need.

## 💻 Development Environment

- **Branch**: `2branch`
- **Server**: http://localhost:3000
- **Database**: Supabase (migration pending)
- **Framework**: Next.js 16.0.0 (Turbopack)

## 📝 Testing Checklist

After SQL migration:
- [ ] Non-staff user can submit request with all fields
- [ ] Regional marketing sees unclaimed requests
- [ ] Regional marketing can claim request
- [ ] Head office can view all requests (view-only for claimed)
- [ ] Badge count updates correctly
- [ ] PDF generation works for non-staff requests

## 🚀 Ready to Continue

All foundational work for non-staff requests is complete and pushed to GitHub. The next steps are clearly defined above. Start with running the SQL migration, then proceed with the priority list.
