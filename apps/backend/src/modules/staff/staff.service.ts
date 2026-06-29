import { prisma } from "../../db";
import { NotFoundError, ConflictError } from "@hospital-saas/utils";
import { createPaginationResponse, calculateSkip, createSortObject } from "@hospital-saas/utils";
import type {
  Staff,
  CreateStaffDto,
  UpdateStaffDto,
  Department,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  Shift,
  CreateShiftDto,
  UpdateShiftDto,
  PaginatedResponse,
  PaginationParams,
} from "@hospital-saas/types";

export class StaffService {
  async createStaff(tenantId: string, data: CreateStaffDto): Promise<Staff> {
    const { hireDate, licenseExpiryDate, qualifications, ...rest } = data;
    
    const staffCount = await prisma.staff.count({ where: { tenantId } });
    const employeeId = `EMP-${new Date().getFullYear()}-${(staffCount + 1).toString().padStart(6, "0")}`;
    
    const staff = await prisma.staff.create({
      data: {
        tenantId,
        employeeId,
        hireDate: new Date(hireDate),
        licenseExpiryDate: licenseExpiryDate ? new Date(licenseExpiryDate) : null,
        qualifications: JSON.stringify(qualifications || []),
        ...rest,
      },
    });
    
    return this.transformStaff(staff);
  }
  
  async findAllStaff(tenantId: string, params: PaginationParams): Promise<PaginatedResponse<Staff>> {
    const { page, limit, sortBy, sortOrder } = params;
    const skip = calculateSkip(page, limit);
    
    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        where: { tenantId },
        skip,
        take: limit,
        orderBy: createSortObject(sortBy, sortOrder),
        include: { user: true },
      }),
      prisma.staff.count({ where: { tenantId } }),
    ]);
    
    return createPaginationResponse(
      staff.map((s) => this.transformStaff(s)),
      total,
      params
    );
  }
  
  async findOneStaff(tenantId: string, id: string): Promise<Staff> {
    const staff = await prisma.staff.findFirst({
      where: { id, tenantId },
      include: { user: true },
    });
    
    if (!staff) {
      throw new NotFoundError("Staff member");
    }
    
    return this.transformStaff(staff);
  }
  
  async updateStaff(tenantId: string, id: string, data: UpdateStaffDto): Promise<Staff> {
    const { hireDate, licenseExpiryDate, qualifications, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (hireDate !== undefined) {
      updateData.hireDate = new Date(hireDate);
    }
    
    if (licenseExpiryDate !== undefined) {
      updateData.licenseExpiryDate = licenseExpiryDate ? new Date(licenseExpiryDate) : null;
    }
    
    if (qualifications !== undefined) {
      updateData.qualifications = JSON.stringify(qualifications);
    }
    
    const staff = await prisma.staff.update({
      where: { id, tenantId },
      data: updateData,
      include: { user: true },
    });
    
    return this.transformStaff(staff);
  }
  
  async deleteStaff(tenantId: string, id: string): Promise<void> {
    await prisma.staff.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }
  
  async createDepartment(tenantId: string, data: CreateDepartmentDto): Promise<Department> {
    const existingDepartment = await prisma.department.findFirst({
      where: { tenantId, code: data.code },
    });
    
    if (existingDepartment) {
      throw new ConflictError("Department with this code already exists");
    }
    
    const department = await prisma.department.create({
      data: { tenantId, ...data },
    });
    
    return this.transformDepartment(department);
  }
  
  async findAllDepartments(tenantId: string): Promise<Department[]> {
    const departments = await prisma.department.findMany({
      where: { tenantId, isActive: true },
      orderBy: { name: "asc" },
    });
    
    return departments.map((d) => this.transformDepartment(d));
  }
  
  async updateDepartment(tenantId: string, id: string, data: UpdateDepartmentDto): Promise<Department> {
    const department = await prisma.department.update({
      where: { id, tenantId },
      data,
    });
    
    return this.transformDepartment(department);
  }
  
  async deleteDepartment(tenantId: string, id: string): Promise<void> {
    await prisma.department.update({
      where: { id, tenantId },
      data: { isActive: false },
    });
  }
  
  async createShift(tenantId: string, data: CreateShiftDto): Promise<Shift> {
    const { date, ...rest } = data;
    
    const shift = await prisma.shift.create({
      data: {
        tenantId,
        date: new Date(date),
        ...rest,
      },
    });
    
    return this.transformShift(shift);
  }
  
  async findAllShifts(tenantId: string, staffId?: string): Promise<Shift[]> {
    const where: any = { tenantId };
    
    if (staffId) {
      where.staffId = staffId;
    }
    
    const shifts = await prisma.shift.findMany({
      where,
      orderBy: { date: "asc" },
    });
    
    return shifts.map((s) => this.transformShift(s));
  }
  
  async updateShift(tenantId: string, id: string, data: UpdateShiftDto): Promise<Shift> {
    const { date, ...rest } = data;
    
    const updateData: any = { ...rest };
    
    if (date !== undefined) {
      updateData.date = new Date(date);
    }
    
    const shift = await prisma.shift.update({
      where: { id, tenantId },
      data: updateData,
    });
    
    return this.transformShift(shift);
  }
  
  async deleteShift(tenantId: string, id: string): Promise<void> {
    await prisma.shift.delete({
      where: { id, tenantId },
    });
  }
  
  private transformStaff(staff: any): Staff {
    return {
      id: staff.id,
      tenantId: staff.tenantId,
      userId: staff.userId,
      employeeId: staff.employeeId,
      department: staff.department,
      specialization: staff.specialization,
      licenseNumber: staff.licenseNumber,
      licenseExpiryDate: staff.licenseExpiryDate,
      qualifications: JSON.parse(staff.qualifications || "[]"),
      hireDate: staff.hireDate,
      terminationDate: staff.terminationDate,
      employmentType: staff.employmentType,
      hourlyRate: staff.hourlyRate,
      salary: staff.salary,
      isActive: staff.isActive,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt,
    };
  }
  
  private transformDepartment(department: any): Department {
    return {
      id: department.id,
      tenantId: department.tenantId,
      name: department.name,
      code: department.code,
      description: department.description,
      headOfDepartmentId: department.headOfDepartmentId,
      isActive: department.isActive,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };
  }
  
  private transformShift(shift: any): Shift {
    return {
      id: shift.id,
      tenantId: shift.tenantId,
      staffId: shift.staffId,
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      breakDuration: shift.breakDuration,
      location: shift.location,
      notes: shift.notes,
      createdAt: shift.createdAt,
      updatedAt: shift.updatedAt,
    };
  }
}

export const staffService = new StaffService();
