import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../db";
import { UnauthorizedError, ConflictError, ValidationError, NotFoundError } from "@hospital-saas/utils";
import { emailService } from "../email/email.service";
import type {
  User,
  LoginDto,
  RegisterDto,
  AuthResponse,
  ChangePasswordDto,
  ForgotPasswordDto,
} from "@hospital-saas/types";
import { EmailTemplate } from "@hospital-saas/types";

export class AuthService {
  async register(data: RegisterDto): Promise<AuthResponse> {
    const { tenantName, tenantSlug, email, password, firstName, lastName } = data;

    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (existingTenant) {
      throw new ConflictError("Tenant with this slug already exists");
    }

    const existingUser = await prisma.user.findFirst({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const tenant = await prisma.tenant.create({
      data: {
        name: tenantName,
        slug: tenantSlug,
        email,
        plan: "BASIC",
        settings: JSON.stringify({
          timezone: "UTC",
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

    const user = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email,
        passwordHash,
        firstName,
        lastName,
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
        emailVerified: false,
      },
    });

    const authResponse = await this.createAuthResponse(user);

    try {
      await this.sendEmailVerification(user.id);

      await emailService.sendWelcomeEmail(tenant.id, user.email, {
        firstName: user.firstName,
        hospitalName: tenant.name,
        loginLink: `${process.env.FRONTEND_URL || "http://localhost:3000"}/login`,
        supportEmail: tenant.email,
      });
    } catch (error) {
      console.error("Failed to send welcome/verification email:", error);
    }

    return authResponse;
  }
  
  async login(data: LoginDto, tenantId?: string): Promise<AuthResponse> {
    const { email, password } = data;

    let user;

    if (tenantId) {
      user = await prisma.user.findFirst({
        where: { email, tenantId },
        include: { tenant: true },
      });
    } else {
      user = await prisma.user.findFirst({
        where: { email },
        include: { tenant: true },
      });
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid credentials");
    }

    if (!user.tenant.isActive) {
      throw new UnauthorizedError("Tenant is inactive");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return await this.createAuthResponse(user);
  }
  
  async me(userId: string): Promise<User> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    
    if (!user || !user.isActive) {
      throw new UnauthorizedError("User not found or inactive");
    }
    
    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      permissions: JSON.parse(user.permissions),
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
  
  async changePassword(userId: string, data: ChangePasswordDto): Promise<void> {
    const { currentPassword, newPassword } = data;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    
    if (!user) {
      throw new UnauthorizedError("User not found");
    }
    
    const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    
    if (!isValidPassword) {
      throw new UnauthorizedError("Current password is incorrect");
    }
    
    const passwordHash = await bcrypt.hash(newPassword, 12);
    
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }
  
  private async generateTokens(userId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const secret = process.env.JWT_SECRET || "dev-secret-key";
    const accessTokenExpiry = this.parseExpiration(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || "15m");
    const refreshTokenExpiry = this.parseExpiration(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || "7d");

    const accessToken = jwt.sign(
      { userId, type: "access" },
      secret,
      { expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || "15m" }
    );

    const refreshToken = jwt.sign(
      { userId, type: "refresh" },
      secret,
      { expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || "7d" }
    );

    return { accessToken, refreshToken };
  }
  
  private async saveSession(userId: string, accessToken: string, refreshToken: string): Promise<void> {
    const accessTokenExpiry = this.parseExpiration(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || "15m");
    const refreshTokenExpiry = this.parseExpiration(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || "7d");
    
    await prisma.session.create({
      data: {
        userId,
        token: accessToken,
        refreshToken,
        expiresAt: new Date(refreshTokenExpiry * 1000),
      },
    });
  }
  
  private async createAuthResponse(user: any): Promise<AuthResponse> {
    const tokens = await this.generateTokens(user.id);
    await this.saveSession(user.id, tokens.accessToken, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        tenantId: user.tenantId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        permissions: JSON.parse(user.permissions),
        isActive: user.isActive,
        emailVerified: user.emailVerified,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }
  
  private parseExpiration(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) {
      const now = Math.floor(Date.now() / 1000);
      const date = new Date();
      switch (expiry) {
        case "15m":
          return now + 15 * 60;
        case "7d":
          return now + 7 * 24 * 60 * 60;
        default:
          return now + 15 * 60;
      }
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const now = Math.floor(Date.now() / 1000);
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };

    return now + value * multipliers[unit];
  }

  async forgotPassword(email: string, tenantId?: string): Promise<void> {
    const user = await prisma.user.findFirst({
      where: { email, tenantId },
      include: { tenant: true },
    });

    if (!user || !user.isActive) {
      throw new NotFoundError("User not found");
    }

    const token = await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: this.generateRandomToken(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    const resetLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${token.token}`;

    await emailService.sendPasswordReset(user.tenantId, user.email, {
      firstName: user.firstName,
      resetLink,
      expiryMinutes: 60,
      hospitalName: user.tenant.name,
    });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetToken || resetToken.used) {
      throw new ValidationError("Invalid or expired token");
    }

    if (new Date() > resetToken.expiresAt) {
      throw new ValidationError("Token has expired");
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { used: true },
      }),
    ]);
  }

  async verifyEmail(userId: string, token: string): Promise<void> {
    const verificationToken = await prisma.emailVerificationToken.findFirst({
      where: { userId, token, used: false },
    });

    if (!verificationToken) {
      throw new ValidationError("Invalid verification token");
    }

    if (new Date() > verificationToken.expiresAt) {
      throw new ValidationError("Token has expired");
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { emailVerified: true },
      }),
      prisma.emailVerificationToken.update({
        where: { id: verificationToken.id },
        data: { used: true },
      }),
    ]);
  }

  async sendEmailVerification(userId: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: true },
    });

    if (!user || user.emailVerified) {
      return;
    }

    const token = await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        token: this.generateRandomToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });

    const verificationLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify-email?token=${token.token}`;

    await emailService.sendEmailVerification(user.tenantId, user.email, {
      firstName: user.firstName,
      verificationLink,
      expiryHours: 24,
      hospitalName: user.tenant.name,
    });
  }

  private generateRandomToken(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
}

export const authService = new AuthService();
