# Hospital Management SaaS

A comprehensive, production-ready hospital management SaaS platform built with modern technologies.

## Features

- **Multi-tenancy**: Complete tenant isolation with subdomain support
- **Patient Management**: Full CRUD operations with medical history tracking
- **Appointment Scheduling**: Calendar-based booking with availability management
- **Medical Records (EHR Lite)**: SOAP notes, vitals tracking, prescriptions
- **Billing & Invoicing**: Invoice generation, payment tracking, financial reports
- **Staff Management**: Staff profiles, departments, shift scheduling
- **Dashboard**: Real-time analytics and KPIs
- **Authentication**: JWT-based auth with role-based access control (RBAC)
- **Security**: Audit logging, input validation, SQL injection prevention

## Tech Stack

### Backend
- **Runtime**: Bun (high-performance JavaScript runtime)
- **Framework**: Elysia (fast, type-safe web framework)
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: Prisma (type-safe database client)
- **Authentication**: JWT access + refresh tokens
- **Validation**: Zod schemas

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **State Management**: React hooks + Context
- **Charts**: Recharts

## Project Structure

```
hospital-management-saas/
├── apps/
│   ├── backend/          # Elysia + Bun API server
│   │   ├── prisma/       # Database schema and migrations
│   │   ├── src/
│   │   │   ├── modules/  # Feature modules (auth, patients, appointments, etc.)
│   │   │   ├── middleware/ # Auth, tenant, audit logging
│   │   │   └── db/       # Database client and seeding
│   │   └── package.json
│   └── frontend/         # Next.js web application
│       ├── src/
│       │   ├── app/      # Next.js App Router pages
│       │   ├── components/ # React components
│       │   └── lib/      # Utilities and API client
│       └── package.json
├── packages/             # Shared packages
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Shared utilities
└── package.json         # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js 18+ or Bun 1.0+
- SQLite 3

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hospital-management-saas
```

2. Install dependencies:
```bash
# Using npm
npm install

# Or using bun (recommended)
bun install
```

3. Set up environment variables:

Backend (apps/backend/.env):
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
JWT_ACCESS_TOKEN_EXPIRES_IN="15m"
JWT_REFRESH_TOKEN_EXPIRES_IN="7d"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

Frontend (apps/frontend/.env.local):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

4. Initialize the database:
```bash
# Generate Prisma client
bun run db:generate

# Push schema to database
bun run db:push

# Seed demo data
bun run db:seed
```

5. Start the development servers:

Backend (in apps/backend):
```bash
bun run dev
```

Frontend (in apps/frontend):
```bash
npm run dev
```

6. Open your browser:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Prisma Studio: http://localhost:5555 (run `bun run db:studio`)

## Demo Credentials

After seeding the database, you can use these credentials:

**Admin:**
- Email: admin@demohospital.com
- Password: password123

**Doctor:**
- Email: doctor@demohospital.com
- Password: password123

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new tenant and admin
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Patients
- `GET /api/patients` - List patients (with pagination and filters)
- `POST /api/patients` - Create patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient (soft delete)

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments/:id` - Get appointment details
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Medical Records
- `GET /api/medical-records` - List medical records
- `POST /api/medical-records` - Create medical record
- `GET /api/medical-records/patient/:patientId` - Get patient records
- `PUT /api/medical-records/:id` - Update medical record
- `DELETE /api/medical-records/:id` - Delete medical record

### Billing
- `GET /api/billing/invoices` - List invoices
- `POST /api/billing/invoices` - Create invoice
- `GET /api/billing/payments` - List payments
- `POST /api/billing/payments` - Create payment
- `GET /api/billing/services` - List services
- `GET /api/billing/report` - Get billing report

### Staff
- `GET /api/staff/members` - List staff
- `POST /api/staff/members` - Create staff
- `GET /api/staff/departments` - List departments
- `GET /api/staff/shifts` - List shifts

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/recent-activity` - Get recent activity
- `GET /api/dashboard/appointments-by-day` - Get appointments by day
- `GET /api/dashboard/revenue-by-month` - Get revenue by month

## Database Schema

### Core Entities
- **Tenant**: Multi-tenant root entity
- **User**: System users with roles and permissions
- **Patient**: Patient profiles and demographics
- **Appointment**: Scheduled appointments
- **MedicalRecord**: Clinical notes (SOAP format)
- **Invoice**: Billing invoices
- **Payment**: Payment transactions
- **Service**: Service catalog with pricing
- **Staff**: Staff profiles and employment info
- **Department**: Organizational departments
- **Shift**: Staff work schedules
- **AuditLog**: Audit trail for compliance

## Security Features

- **Authentication**: JWT access and refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Tenant Isolation**: All data scoped to tenant
- **Audit Logging**: All PHI access logged
- **Input Validation**: Zod schemas on all endpoints
- **SQL Injection Prevention**: Prisma ORM
- **CORS**: Configured for frontend origin
- **Password Security**: bcrypt hashing (12 rounds)

## Roles & Permissions

### Roles
- **SUPER_ADMIN**: Full system access
- **ADMIN**: Full tenant access
- **DOCTOR**: Patient care and records
- **NURSE**: Patient care support
- **RECEPTIONIST**: Appointments and patient management
- **BILLING**: Invoicing and payments
- **STAFF**: Limited access

### Permissions
- `patient:read`, `patient:write`, `patient:delete`
- `appointment:read`, `appointment:write`, `appointment:delete`
- `medical_record:read`, `medical_record:write`
- `billing:read`, `billing:write`
- `staff:read`, `staff:write`, `staff:delete`
- `reports:read`
- `settings:write`

## Development

### Running Tests
```bash
# Backend
cd apps/backend && bun test

# Frontend
cd apps/frontend && npm test
```

### Code Quality
```bash
# Linting
bun run lint

# Formatting
bun run format
```

### Database Migrations
```bash
# Create migration
cd apps/backend && bun prisma migrate dev --name migration_name

# Reset database
bun prisma migrate reset

# View database
bun prisma studio
```

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use PostgreSQL instead of SQLite
3. Set strong `JWT_SECRET`
4. Configure CORS for production domain
5. Enable HTTPS
6. Set up database backups

### Frontend
1. Build: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Set `NEXT_PUBLIC_API_URL` to production API

## License

MIT

## Support

For support, email support@medcare.com or create an issue in the repository.
