import { api } from "./api";
import type { User, AuthResponse, LoginDto, RegisterDto } from "@hospital-saas/types";

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

class AuthManager {
  private state: AuthState = {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
  };

  private listeners: Set<() => void> = new Set();

  constructor() {
    if (typeof window !== "undefined") {
      this.loadFromStorage();
    }
  }

  private loadFromStorage() {
    const token = localStorage.getItem("token");
    const refreshToken = localStorage.getItem("refreshToken");
    const userStr = localStorage.getItem("user");

    if (token) {
      this.state.token = token;
      api.setToken(token);
    }

    if (refreshToken) {
      this.state.refreshToken = refreshToken;
    }

    if (userStr) {
      try {
        this.state.user = JSON.parse(userStr);
        this.state.isAuthenticated = true;
      } catch (e) {
        console.error("Failed to parse user from storage", e);
      }
    }
  }

  private saveToStorage() {
    if (typeof window === "undefined") return;

    if (this.state.token) {
      localStorage.setItem("token", this.state.token);
      api.setToken(this.state.token);
    } else {
      localStorage.removeItem("token");
      api.setToken(null);
    }

    if (this.state.refreshToken) {
      localStorage.setItem("refreshToken", this.state.refreshToken);
    } else {
      localStorage.removeItem("refreshToken");
    }

    if (this.state.user) {
      localStorage.setItem("user", JSON.stringify(this.state.user));
    } else {
      localStorage.removeItem("user");
    }
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getState(): AuthState {
    return { ...this.state };
  }

  async login(credentials: LoginDto): Promise<void> {
    const response = await api.post<AuthResponse>("/auth/login", credentials);
    
    this.state.user = response.user;
    this.state.token = response.accessToken;
    this.state.refreshToken = response.refreshToken;
    this.state.isAuthenticated = true;
    
    this.saveToStorage();
    this.notify();
  }

  async register(data: RegisterDto): Promise<void> {
    const response = await api.post<AuthResponse>("/auth/register", data);
    
    this.state.user = response.user;
    this.state.token = response.accessToken;
    this.state.refreshToken = response.refreshToken;
    this.state.isAuthenticated = true;
    
    this.saveToStorage();
    this.notify();
  }

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error("Logout API call failed", e);
    }

    this.state.user = null;
    this.state.token = null;
    this.state.refreshToken = null;
    this.state.isAuthenticated = false;
    
    this.saveToStorage();
    this.notify();
  }

  async refreshUser(): Promise<void> {
    if (!this.state.isAuthenticated) return;

    try {
      const user = await api.get<User>("/auth/me");
      this.state.user = user;
      this.saveToStorage();
      this.notify();
    } catch (e) {
      console.error("Failed to refresh user", e);
      this.logout();
    }
  }

  hasPermission(permission: string): boolean {
    if (!this.state.user) return false;
    return this.state.user.permissions.includes(permission);
  }

  hasRole(role: string): boolean {
    if (!this.state.user) return false;
    return this.state.user.role === role;
  }
}

export const authManager = new AuthManager();
