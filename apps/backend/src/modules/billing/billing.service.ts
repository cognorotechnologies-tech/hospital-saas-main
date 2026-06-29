import { prisma } from "../../db";
import { NotFoundError, ConflictError } from "@hospital-saas/utils";
import { createPaginationResponse, calculateSkip, createSortObject } from "@hospital-saas/utils";
import { emailService } from "../email/email.service";
import type {
  Invoice,
  CreateInvoiceDto,
  UpdateInvoiceDto,
  Payment,
  CreatePaymentDto,
  Service,
  CreateServiceDto,
  UpdateServiceDto,
  BillingReport,
  PaginatedResponse,
  PaginationParams,
} from "@hospital-saas/types";

export class BillingService {
  async createInvoice(tenantId: string, data: CreateInvoiceDto): Promise<Invoice> {
    const { invoiceDate, dueDate, items, ...rest } = data;

    const invoiceCount = await prisma.invoice.count({
      where: { tenantId },
    });

    const invoiceNumber = `INV-${new Date().getFullYear()}-${(invoiceCount + 1).toString().padStart(6, "0")}`;

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const tax = 0;
    const discount = 0;
    const total = subtotal + tax - discount;

    const invoiceItems = items.map((item, index) => ({
      id: `tmp-${index}`,
      ...item,
      total: item.quantity * item.unitPrice,
    }));

    const invoice = await prisma.invoice.create({
      data: {
        tenantId,
        invoiceNumber,
        invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
        dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        subtotal,
        tax,
        discount,
        total,
        items: JSON.stringify(invoiceItems),
        ...rest,
      },
    });

    const transformedInvoice = this.transformInvoice(invoice);

    try {
      const patient = await prisma.patient.findUnique({
        where: { id: data.patientId },
      });

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (patient?.email && tenant) {
        await emailService.sendInvoice(tenantId, patient.email, {
          patientName: `${patient.firstName} ${patient.lastName}`,
          invoiceNumber,
          invoiceDate: new Date(invoice.invoiceDate).toLocaleDateString(),
          dueDate: new Date(invoice.dueDate).toLocaleDateString(),
          totalAmount: total.toFixed(2),
          currency: "USD",
          paymentLink: `${process.env.FRONTEND_URL || "http://localhost:3000"}/invoices/${invoice.id}`,
          hospitalName: tenant.name,
          items: invoiceItems.map((item: any) => ({
            description: item.description,
            quantity: item.quantity,
            amount: `${item.total.toFixed(2)}`,
          })),
        });
      }
    } catch (error) {
      console.error("Failed to send invoice email:", error);
    }

    return transformedInvoice;
  }
  
  async findAllInvoices(
    tenantId: string,
    params: PaginationParams
  ): Promise<PaginatedResponse<Invoice>> {
    const { page, limit, sortBy, sortOrder } = params;
    const skip = calculateSkip(page, limit);
    
    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where: { tenantId },
        skip,
        take: limit,
        orderBy: createSortObject(sortBy || "invoiceDate", sortOrder || "desc"),
        include: { patient: true },
      }),
      prisma.invoice.count({ where: { tenantId } }),
    ]);
    
    return createPaginationResponse(
      invoices.map((inv) => this.transformInvoice(inv)),
      total,
      params
    );
  }
  
  async findOneInvoice(tenantId: string, id: string): Promise<Invoice> {
    const invoice = await prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { patient: true, payments: true },
    });
    
    if (!invoice) {
      throw new NotFoundError("Invoice");
    }
    
    return this.transformInvoice(invoice);
  }
  
  async updateInvoice(tenantId: string, id: string, data: UpdateInvoiceDto): Promise<Invoice> {
    const { invoiceDate, dueDate, items, status, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (invoiceDate !== undefined) {
      updateData.invoiceDate = new Date(invoiceDate);
    }
    
    if (dueDate !== undefined) {
      updateData.dueDate = new Date(dueDate);
    }
    
    if (status !== undefined) {
      updateData.status = status;
    }
    
    if (items !== undefined) {
      const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
      const total = subtotal;
      
      updateData.items = JSON.stringify(
        items.map((item, index) => ({
          id: `tmp-${index}`,
          ...item,
          total: item.quantity * item.unitPrice,
        }))
      );
      updateData.subtotal = subtotal;
      updateData.total = total;
    }
    
    const invoice = await prisma.invoice.update({
      where: { id, tenantId },
      data: updateData,
      include: { patient: true, payments: true },
    });
    
    return this.transformInvoice(invoice);
  }
  
  async deleteInvoice(tenantId: string, id: string): Promise<void> {
    await prisma.invoice.delete({
      where: { id, tenantId },
    });
  }
  
  async createPayment(tenantId: string, data: CreatePaymentDto): Promise<Payment> {
    const { paymentDate, ...rest } = data;

    const invoice = await prisma.invoice.findFirst({
      where: { id: data.invoiceId, tenantId },
      include: { patient: true },
    });

    if (!invoice) {
      throw new NotFoundError("Invoice");
    }

    const payment = await prisma.$transaction(async (tx) => {
      const newPayment = await tx.payment.create({
        data: {
          tenantId,
          paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
          ...rest,
        },
      });

      const payments = await tx.payment.findMany({
        where: { invoiceId: data.invoiceId },
      });

      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

      let status = invoice.status;
      if (totalPaid >= invoice.total) {
        status = "PAID";
      } else if (totalPaid > 0) {
        status = "PARTIALLY_PAID";
      }

      await tx.invoice.update({
        where: { id: data.invoiceId },
        data: { status },
      });

      return newPayment;
    });

    const transformedPayment = this.transformPayment(payment);

    try {
      const patient = await prisma.patient.findUnique({
        where: { id: invoice.patientId },
      });

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });

      if (patient?.email && tenant) {
        await emailService.sendPaymentConfirmation(tenantId, patient.email, {
          patientName: `${patient.firstName} ${patient.lastName}`,
          invoiceNumber: invoice.invoiceNumber,
          paymentDate: new Date(paymentDate ? new Date(paymentDate) : new Date()).toLocaleDateString(),
          amount: data.amount.toFixed(2),
          currency: "USD",
          hospitalName: tenant.name,
          receiptLink: `${process.env.FRONTEND_URL || "http://localhost:3000"}/invoices/${invoice.invoiceNumber}`,
        });
      }
    } catch (error) {
      console.error("Failed to send payment confirmation email:", error);
    }

    return transformedPayment;
  }
  
  async findAllPayments(tenantId: string, params: PaginationParams): Promise<PaginatedResponse<Payment>> {
    const { page, limit, sortBy, sortOrder } = params;
    const skip = calculateSkip(page, limit);
    
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: { tenantId },
        skip,
        take: limit,
        orderBy: createSortObject(sortBy || "paymentDate", sortOrder || "desc"),
      }),
      prisma.payment.count({ where: { tenantId } }),
    ]);
    
    return createPaginationResponse(
      payments.map((p) => this.transformPayment(p)),
      total,
      params
    );
  }
  
  async createService(tenantId: string, data: CreateServiceDto): Promise<Service> {
    const existingService = await prisma.service.findFirst({
      where: { tenantId, code: data.code },
    });
    
    if (existingService) {
      throw new ConflictError("Service with this code already exists");
    }
    
    const service = await prisma.service.create({
      data: { tenantId, ...data },
    });
    
    return this.transformService(service);
  }
  
  async findAllServices(tenantId: string): Promise<Service[]> {
    const services = await prisma.service.findMany({
      where: { tenantId, isActive: true },
      orderBy: { name: "asc" },
    });
    
    return services.map((s) => this.transformService(s));
  }
  
  async updateService(tenantId: string, id: string, data: UpdateServiceDto): Promise<Service> {
    const service = await prisma.service.update({
      where: { id, tenantId },
      data,
    });
    
    return this.transformService(service);
  }
  
  async deleteService(tenantId: string, id: string): Promise<void> {
    await prisma.service.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }
  
  async getReport(tenantId: string): Promise<BillingReport> {
    const [totalRevenue, totalInvoices, paidInvoices, pendingInvoices, overdueInvoices] =
      await Promise.all([
        prisma.payment.aggregate({
          where: { tenantId },
          _sum: { amount: true },
        }),
        prisma.invoice.count({ where: { tenantId } }),
        prisma.invoice.count({ where: { tenantId, status: "PAID" } }),
        prisma.invoice.count({ where: { tenantId, status: "PENDING" } }),
        prisma.invoice.count({ where: { tenantId, status: "OVERDUE" } }),
      ]);
    
    return {
      totalRevenue: totalRevenue._sum.amount || 0,
      totalInvoices,
      paidInvoices,
      pendingInvoices,
      overdueInvoices,
      averagePaymentTime: 0,
    };
  }
  
  private transformInvoice(invoice: any): Invoice {
    const items = JSON.parse(invoice.items || "[]");
    const payments = invoice.payments || [];
    
    return {
      id: invoice.id,
      tenantId: invoice.tenantId,
      patientId: invoice.patientId,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate,
      subtotal: invoice.subtotal,
      tax: invoice.tax,
      discount: invoice.discount,
      total: invoice.total,
      status: invoice.status,
      items: items.map((item: any, index: number) => ({
        id: item.id || `item-${index}`,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
        serviceDate: item.serviceDate,
      })),
      payments: payments.map((p: any) => this.transformPayment(p)),
      notes: invoice.notes,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    };
  }
  
  private transformPayment(payment: any): Payment {
    return {
      id: payment.id,
      invoiceId: payment.invoiceId,
      tenantId: payment.tenantId,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      paymentMethod: payment.paymentMethod,
      referenceNumber: payment.referenceNumber,
      notes: payment.notes,
      createdAt: payment.createdAt,
    };
  }
  
  private transformService(service: any): Service {
    return {
      id: service.id,
      tenantId: service.tenantId,
      code: service.code,
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      isActive: service.isActive,
      createdAt: service.createdAt,
      updatedAt: service.updatedAt,
    };
  }
}

export const billingService = new BillingService();
