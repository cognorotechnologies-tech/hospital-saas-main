import { prisma } from "../../db";
import { startOfDay, endOfDay, addDays } from "@hospital-saas/utils";

export interface DashboardStats {
  patients: {
    total: number;
    newThisMonth: number;
  };
  appointments: {
    totalToday: number;
    upcomingThisWeek: number;
    completedThisMonth: number;
  };
  revenue: {
    thisMonth: number;
    thisYear: number;
    pendingPayments: number;
  };
  staff: {
    total: number;
    activeToday: number;
  };
}

export interface RecentActivity {
  id: string;
  type: "APPOINTMENT" | "PATIENT" | "INVOICE" | "MEDICAL_RECORD";
  title: string;
  description: string;
  timestamp: Date;
}

export class DashboardService {
  async getStats(tenantId: string): Promise<DashboardStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const weekEnd = addDays(now, 7);
    
    const [
      totalPatients,
      newPatientsThisMonth,
      appointmentsToday,
      upcomingAppointments,
      completedAppointmentsMonth,
      revenueMonth,
      revenueYear,
      pendingPayments,
      totalStaff,
    ] = await Promise.all([
      prisma.patient.count({ where: { tenantId, isActive: true } }),
      prisma.patient.count({
        where: { tenantId, isActive: true, createdAt: { gte: startOfMonth } },
      }),
      prisma.appointment.count({
        where: {
          tenantId,
          appointmentDate: { gte: todayStart, lte: todayEnd },
          status: { notIn: ["CANCELLED", "NO_SHOW"] },
        },
      }),
      prisma.appointment.count({
        where: {
          tenantId,
          appointmentDate: { gte: todayStart, lte: weekEnd },
          status: { in: ["SCHEDULED", "CONFIRMED"] },
        },
      }),
      prisma.appointment.count({
        where: {
          tenantId,
          status: "COMPLETED",
          appointmentDate: { gte: startOfMonth, lte: now },
        },
      }),
      prisma.payment.aggregate({
        where: {
          tenantId,
          paymentDate: { gte: startOfMonth, lte: now },
        },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: {
          tenantId,
          paymentDate: { gte: startOfYear, lte: now },
        },
        _sum: { amount: true },
      }),
      prisma.invoice.aggregate({
        where: {
          tenantId,
          status: { in: ["PENDING", "OVERDUE"] },
        },
        _sum: { total: true },
      }),
      prisma.staff.count({ where: { tenantId, isActive: true } }),
    ]);
    
    return {
      patients: {
        total: totalPatients,
        newThisMonth: newPatientsThisMonth,
      },
      appointments: {
        totalToday: appointmentsToday,
        upcomingThisWeek: upcomingAppointments,
        completedThisMonth: completedAppointmentsMonth,
      },
      revenue: {
        thisMonth: revenueMonth._sum.amount || 0,
        thisYear: revenueYear._sum.amount || 0,
        pendingPayments: pendingPayments._sum.total || 0,
      },
      staff: {
        total: totalStaff,
        activeToday: totalStaff,
      },
    };
  }
  
  async getRecentActivity(tenantId: string, limit: number = 10): Promise<RecentActivity[]> {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const [recentAppointments, recentPatients, recentInvoices] = await Promise.all([
      prisma.appointment.findMany({
        where: {
          tenantId,
          updatedAt: { gte: weekAgo },
        },
        orderBy: { updatedAt: "desc" },
        take: limit,
        include: { patient: true },
      }),
      prisma.patient.findMany({
        where: {
          tenantId,
          createdAt: { gte: weekAgo },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      prisma.invoice.findMany({
        where: {
          tenantId,
          createdAt: { gte: weekAgo },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
    ]);
    
    const activities: RecentActivity[] = [];
    
    recentAppointments.forEach((apt) => {
      activities.push({
        id: apt.id,
        type: "APPOINTMENT",
        title: `Appointment ${apt.status.toLowerCase()}`,
        description: `${apt.patient.firstName} ${apt.patient.lastName} - ${apt.reason}`,
        timestamp: apt.updatedAt,
      });
    });
    
    recentPatients.forEach((patient) => {
      activities.push({
        id: patient.id,
        type: "PATIENT",
        title: "New patient registered",
        description: `${patient.firstName} ${patient.lastName}`,
        timestamp: patient.createdAt,
      });
    });
    
    recentInvoices.forEach((invoice) => {
      activities.push({
        id: invoice.id,
        type: "INVOICE",
        title: `Invoice ${invoice.status.toLowerCase()}`,
        description: `${invoice.invoiceNumber} - $${invoice.total.toFixed(2)}`,
        timestamp: invoice.createdAt,
      });
    });
    
    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    return activities.slice(0, limit);
  }
  
  async getAppointmentsByDay(tenantId: string, days: number = 7): Promise<Array<{ date: string; count: number }>> {
    const endDate = new Date();
    const startDate = addDays(endDate, -days);
    
    const appointments = await prisma.appointment.findMany({
      where: {
        tenantId,
        appointmentDate: { gte: startDate, lte: endDate },
        status: { notIn: ["CANCELLED", "NO_SHOW"] },
      },
      select: {
        appointmentDate: true,
      },
    });
    
    const byDate: Record<string, number> = {};
    
    for (let i = 0; i < days; i++) {
      const date = addDays(endDate, -i);
      const dateStr = date.toISOString().split("T")[0];
      byDate[dateStr] = 0;
    }
    
    appointments.forEach((apt) => {
      const dateStr = apt.appointmentDate.toISOString().split("T")[0];
      if (byDate.hasOwnProperty(dateStr)) {
        byDate[dateStr]++;
      }
    });
    
    return Object.entries(byDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  
  async getRevenueByMonth(tenantId: string, months: number = 12): Promise<Array<{ month: string; revenue: number }>> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
    
    const payments = await prisma.payment.findMany({
      where: {
        tenantId,
        paymentDate: { gte: startDate, lte: now },
      },
      select: {
        paymentDate: true,
        amount: true,
      },
    });
    
    const byMonth: Record<string, number> = {};
    
    for (let i = 0; i < months; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = date.toISOString().slice(0, 7);
      byMonth[monthStr] = 0;
    }
    
    payments.forEach((payment) => {
      const monthStr = payment.paymentDate.toISOString().slice(0, 7);
      if (byMonth.hasOwnProperty(monthStr)) {
        byMonth[monthStr] += payment.amount;
      }
    });
    
    return Object.entries(byMonth)
      .map(([month, revenue]) => ({ month, revenue }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}

export const dashboardService = new DashboardService();
