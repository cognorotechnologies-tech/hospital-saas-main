export interface Staff {
  id: string;
  tenantId: string;
  userId: string;
  employeeId: string;
  department: string;
  specialization?: string;
  licenseNumber?: string;
  licenseExpiryDate?: Date;
  qualifications: string[];
  hireDate: Date;
  terminationDate?: Date;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM";
  hourlyRate?: number;
  salary?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Department {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  description?: string;
  headOfDepartmentId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Shift {
  id: string;
  tenantId: string;
  staffId: string;
  date: Date;
  startTime: string;
  endTime: string;
  breakDuration?: number;
  location?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateStaffDto {
  userId: string;
  department: string;
  specialization?: string;
  licenseNumber?: string;
  licenseExpiryDate?: Date | string;
  qualifications: string[];
  hireDate: Date | string;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM";
  hourlyRate?: number;
  salary?: number;
}

export interface UpdateStaffDto {
  department?: string;
  specialization?: string;
  licenseNumber?: string;
  licenseExpiryDate?: Date | string;
  qualifications?: string[];
  terminationDate?: Date | string;
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM";
  hourlyRate?: number;
  salary?: number;
  isActive?: boolean;
}

export interface CreateDepartmentDto {
  name: string;
  code: string;
  description?: string;
  headOfDepartmentId?: string;
}

export interface UpdateDepartmentDto {
  name?: string;
  code?: string;
  description?: string;
  headOfDepartmentId?: string;
  isActive?: boolean;
}

export interface CreateShiftDto {
  staffId: string;
  date: Date | string;
  startTime: string;
  endTime: string;
  breakDuration?: number;
  location?: string;
  notes?: string;
}

export interface UpdateShiftDto {
  date?: Date | string;
  startTime?: string;
  endTime?: string;
  breakDuration?: number;
  location?: string;
  notes?: string;
}
