import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");
  
  const passwordHash = await bcrypt.hash("password123", 12);
  
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo-hospital" },
    update: {},
    create: {
      name: "Demo Hospital",
      slug: "demo-hospital",
      email: "admin@demohospital.com",
      phone: "+1-555-0100",
      address: "123 Main Street",
      plan: "PROFESSIONAL",
      maxUsers: 100,
      maxPatients: 1000,
      isActive: true,
      settings: JSON.stringify({
        timezone: "America/New_York",
        dateFormat: "MM/DD/YYYY",
        timeFormat: "12h",
        currency: "USD",
        language: "en",
        appointmentReminderEnabled: true,
        appointmentReminderHours: 24,
        autoGenerateInvoice: false,
        invoicePrefix: "INV",
      }),
    },
  });
  
  console.log(`✅ Created tenant: ${tenant.name}`);

  const emailSettings = await prisma.emailSettings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      provider: "smtp",
      enabled: true,
      appointmentReminderEnabled: true,
      appointmentReminderHours: 24,
      welcomeEmailEnabled: true,
      invoiceEmailEnabled: true,
      paymentConfirmationEnabled: true,
      customBranding: JSON.stringify({
        hospitalName: tenant.name,
        logo: "",
        address: tenant.address,
        phone: tenant.phone,
        email: tenant.email,
        primaryColor: "#0891b2",
        footerText: "Thank you for choosing Demo Hospital",
      }),
    },
  });

  console.log(`✅ Created email settings`);

  const adminUser = await prisma.user.upsert({
    where: { id: "admin-user-id" },
    update: {},
    create: {
      id: "admin-user-id",
      tenantId: tenant.id,
      email: "admin@demohospital.com",
      passwordHash,
      firstName: "Admin",
      lastName: "User",
      role: "ADMIN",
      permissions: JSON.stringify([
        "patient:read",
        "patient:write",
        "patient:delete",
        "appointment:read",
        "appointment:write",
        "appointment:delete",
        "medical_record:read",
        "medical_record:write",
        "billing:read",
        "billing:write",
        "staff:read",
        "staff:write",
        "staff:delete",
        "reports:read",
        "settings:write",
      ]),
      isActive: true,
      emailVerified: true,
    },
  });
  
  console.log(`✅ Created admin user: ${adminUser.email}`);
  
  const doctorUser = await prisma.user.upsert({
    where: { id: "doctor-user-id" },
    update: {},
    create: {
      id: "doctor-user-id",
      tenantId: tenant.id,
      email: "doctor@demohospital.com",
      passwordHash,
      firstName: "Dr. Sarah",
      lastName: "Johnson",
      role: "DOCTOR",
      permissions: JSON.stringify([
        "patient:read",
        "patient:write",
        "appointment:read",
        "appointment:write",
        "medical_record:read",
        "medical_record:write",
        "reports:read",
      ]),
      isActive: true,
      emailVerified: true,
    },
  });
  
  console.log(`✅ Created doctor user: ${doctorUser.email}`);
  
  const doctorStaff = await prisma.staff.upsert({
    where: { userId: doctorUser.id },
    update: {},
    create: {
      tenantId: tenant.id,
      userId: doctorUser.id,
      employeeId: "EMP-2024-000001",
      department: "General Medicine",
      specialization: "Family Medicine",
      licenseNumber: "MD-12345",
      licenseExpiryDate: new Date("2025-12-31"),
      qualifications: JSON.stringify(["MD", "Board Certified"]),
      hireDate: new Date("2020-01-15"),
      employmentType: "FULL_TIME",
      salary: 150000,
      isActive: true,
    },
  });
  
  console.log(`✅ Created staff record for doctor`);
  
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { id: "dept-general" },
      update: {},
      create: {
        id: "dept-general",
        tenantId: tenant.id,
        name: "General Medicine",
        code: "GM",
        description: "General medical services",
        headOfDepartmentId: doctorStaff.id,
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { id: "dept-pediatrics" },
      update: {},
      create: {
        id: "dept-pediatrics",
        tenantId: tenant.id,
        name: "Pediatrics",
        code: "PD",
        description: "Pediatric care",
        isActive: true,
      },
    }),
    prisma.department.upsert({
      where: { id: "dept-cardiology" },
      update: {},
      create: {
        id: "dept-cardiology",
        tenantId: tenant.id,
        name: "Cardiology",
        code: "CD",
        description: "Cardiac care",
        isActive: true,
      },
    }),
  ]);
  
  console.log(`✅ Created ${departments.length} departments`);
  
  const services = await Promise.all([
    prisma.service.create({
      data: {
        tenantId: tenant.id,
        code: "CONS-001",
        name: "General Consultation",
        description: "Standard doctor consultation",
        category: "Consultation",
        price: 100,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        tenantId: tenant.id,
        code: "CONS-002",
        name: "Follow-up Visit",
        description: "Follow-up appointment",
        category: "Consultation",
        price: 75,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        tenantId: tenant.id,
        code: "LAB-001",
        name: "Blood Work",
        description: "Complete blood count",
        category: "Lab",
        price: 50,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        tenantId: tenant.id,
        code: "IMG-001",
        name: "X-Ray",
        description: "Standard X-Ray",
        category: "Imaging",
        price: 150,
        isActive: true,
      },
    }),
  ]);
  
  console.log(`✅ Created ${services.length} services`);
  
  for (let i = 1; i <= 5; i++) {
    const patient = await prisma.patient.create({
      data: {
        tenantId: tenant.id,
        patientId: `PTN-24-00000${i}`,
        firstName: ["John", "Jane", "Michael", "Emily", "David"][i - 1],
        lastName: ["Smith", "Doe", "Brown", "Wilson", "Taylor"][i - 1],
        dateOfBirth: new Date(1980 + i * 5, 0, 15),
        gender: i % 2 === 0 ? "FEMALE" : "MALE",
        bloodType: ["A+", "B+", "O+", "AB+", "A-"][i - 1],
        email: `patient${i}@example.com`,
        phone: `+1-555-010${i}`,
        address: `${100 + i} Oak Street`,
        city: "Springfield",
        state: "IL",
        zipCode: "62701",
        country: "USA",
        emergencyContactName: "Emergency Contact",
        emergencyContactPhone: "+1-555-9999",
        emergencyContactRelation: "Spouse",
        insuranceProvider: "Health Insurance Co",
        insurancePolicyNumber: `POL-${1000 + i}`,
        allergies: JSON.stringify(i === 1 ? ["Penicillin"] : []),
        chronicConditions: JSON.stringify(i === 2 ? ["Diabetes"] : []),
        notes: "Regular patient",
        isActive: true,
      },
    });
    
    console.log(`✅ Created patient: ${patient.firstName} ${patient.lastName}`);
    
    const appointmentDate = new Date();
    appointmentDate.setDate(appointmentDate.getDate() + i);
    
    const appointment = await prisma.appointment.create({
      data: {
        tenantId: tenant.id,
        patientId: patient.id,
        doctorId: doctorUser.id,
        appointmentDate,
        startTime: "09:00",
        endTime: "09:30",
        duration: 30,
        type: "CONSULTATION",
        status: i <= 2 ? "CONFIRMED" : "SCHEDULED",
        reason: "Regular checkup",
        notes: "Annual checkup",
        symptoms: JSON.stringify([]),
        isRecurring: false,
        reminderSent: false,
      },
    });
    
    console.log(`✅ Created appointment for patient ${i}`);
  }
  
  console.log("\n✨ Database seeding completed successfully!");
  console.log("\n📋 Login credentials:");
  console.log("   Admin: admin@demohospital.com / password123");
  console.log("   Doctor: doctor@demohospital.com / password123");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
