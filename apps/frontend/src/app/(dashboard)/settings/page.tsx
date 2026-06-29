"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/use-toast";
import {
  Building2,
  Bell,
  CreditCard,
  Shield,
  Users,
  Palette,
  Save,
  Mail,
  Send,
  RefreshCw,
  Database,
} from "lucide-react";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [organizationSettings, setOrganizationSettings] = useState({
    name: "MedCare Hospital",
    email: "contact@medcare.com",
    phone: "+1 234 567 8900",
    address: "123 Healthcare Street",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    country: "USA",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    appointmentReminders: true,
    billingAlerts: true,
    weeklyReports: false,
  });

  const [emailSettings, setEmailSettings] = useState({
    provider: "smtp",
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPassword: "",
    smtpFrom: "",
    smtpFromName: "",
    resendApiKey: "",
    sendgridApiKey: "",
    enabled: true,
    appointmentReminderEnabled: true,
    appointmentReminderHours: "24",
    welcomeEmailEnabled: true,
    invoiceEmailEnabled: true,
    paymentConfirmationEnabled: true,
    customBranding: {
      hospitalName: "",
      logo: "",
      address: "",
      phone: "",
      email: "",
      primaryColor: "#0891b2",
      footerText: "",
    },
  });
  const [isLoadingEmail, setIsLoadingEmail] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [emailLogs, setEmailLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);

  const [billingSettings, setBillingSettings] = useState({
    currency: "USD",
    taxRate: "10",
    invoicePrefix: "INV",
    paymentTerms: "30",
  });

  const handleSaveOrganization = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast({
        title: "Success",
        description: "Organization settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast({
        title: "Success",
        description: "Notification settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveBilling = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast({
        title: "Success",
        description: "Billing settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadEmailSettings = async () => {
    try {
      const data = await api.get("/api/email/settings");
      setEmailSettings({
        provider: data.provider || "smtp",
        smtpHost: data.smtpHost || "",
        smtpPort: data.smtpPort ? String(data.smtpPort) : "587",
        smtpUser: data.smtpUser || "",
        smtpPassword: "",
        smtpFrom: data.smtpFrom || "",
        smtpFromName: data.smtpFromName || "",
        resendApiKey: "",
        sendgridApiKey: "",
        enabled: data.enabled ?? true,
        appointmentReminderEnabled: data.appointmentReminderEnabled ?? true,
        appointmentReminderHours: String(data.appointmentReminderHours ?? 24),
        welcomeEmailEnabled: data.welcomeEmailEnabled ?? true,
        invoiceEmailEnabled: data.invoiceEmailEnabled ?? true,
        paymentConfirmationEnabled: data.paymentConfirmationEnabled ?? true,
        customBranding: data.customBranding || {
          hospitalName: "",
          logo: "",
          address: "",
          phone: "",
          email: "",
          primaryColor: "#0891b2",
          footerText: "",
        },
      });
    } catch (error: {
      console.error("Failed to load email settings:", error);
    });
  };

  const loadEmailLogs = async () => {
    try {
      const data = await api.get("/api/email/logs", { limit: 20, page: 1 });
      setEmailLogs(data.logs || []);
    } catch (error) {
      console.error("Failed to load email logs:", error);
    }
  };

  const handleSaveEmailSettings = async () => {
    setIsLoadingEmail(true);
    try {
      await api.put("/api/email/settings", {
        provider: emailSettings.provider,
        smtpHost: emailSettings.smtpHost || undefined,
        smtpPort: emailSettings.smtpPort ? parseInt(emailSettings.smtpPort) : undefined,
        smtpUser: emailSettings.smtpUser || undefined,
        smtpPassword: emailSettings.smtpPassword || undefined,
        smtpFrom: emailSettings.smtpFrom || undefined,
        smtpFromName: emailSettings.smtpFromName || undefined,
        resendApiKey: emailSettings.resendApiKey || undefined,
        sendgridApiKey: emailSettings.sendgridApiKey || undefined,
        enabled: emailSettings.enabled,
        appointmentReminderEnabled: emailSettings.appointmentReminderEnabled,
        appointmentReminderHours: parseInt(emailSettings.appointmentReminderHours),
        welcomeEmailEnabled: emailSettings.welcomeEmailEnabled,
        invoiceEmailEnabled: emailSettings.invoiceEmailEnabled,
        paymentConfirmationEnabled: emailSettings.paymentConfirmationEnabled,
        customBranding: emailSettings.customBranding,
      });
      toast({
        title: "Success",
        description: "Email settings saved successfully",
      });
    } catch (error) {
      console.error("Failed to save email settings:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save email settings",
        variant: "destructive",
      });
    } finally {
      setIsLoadingEmail(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    try {
      const data = await api.post("/api/email/test", {
        to: emailSettings.smtpFrom || "test@example.com",
      });
      if (data.success) {
        toast({
          title: "Success",
          description: "Email connection test successful",
        });
      } else {
        toast({
          title: "Warning",
          description: data.message || "Connection test completed with warnings",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to test email connection:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to test email connection",
        variant: "destructive",
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleResendEmail = async (id: string) => {
    try {
      await api.post(`/api/email/resend/${id}`);
      toast({
        title: "Success",
        description: "Email queued for resend",
      });
      await loadEmailLogs();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend email",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadEmailSettings();
  }, []);

  useEffect(() => {
    if (showLogs) {
      loadEmailLogs();
    }
  }, [showLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your organization and application settings
        </p>
      </div>

      <Tabs defaultValue="organization" className="space-y-6">
        <TabsList>
          <TabsTrigger value="organization" className="gap-2">
            <Building2 className="h-4 w-4" />
            Organization
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="billing" className="gap-2">
            <CreditCard className="h-4 w-4" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="organization">
          <Card>
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>
                Manage your organization information and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="orgName">Organization Name</Label>
                  <Input
                    id="orgName"
                    value={organizationSettings.name}
                    onChange={(e) =>
                      setOrganizationSettings((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="orgEmail">Email</Label>
                  <Input
                    id="orgEmail"
                    type="email"
                    value={organizationSettings.email}
                    onChange={(e) =>
                      setOrganizationSettings((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="orgPhone">Phone</Label>
                  <Input
                    id="orgPhone"
                    type="tel"
                    value={organizationSettings.phone}
                    onChange={(e) =>
                      setOrganizationSettings((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Address</h3>
                <div className="space-y-2">
                  <Label htmlFor="orgAddress">Street Address</Label>
                  <Input
                    id="orgAddress"
                    value={organizationSettings.address}
                    onChange={(e) =>
                      setOrganizationSettings((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="orgCity">City</Label>
                    <Input
                      id="orgCity"
                      value={organizationSettings.city}
                      onChange={(e) =>
                        setOrganizationSettings((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgState">State</Label>
                    <Input
                      id="orgState"
                      value={organizationSettings.state}
                      onChange={(e) =>
                        setOrganizationSettings((prev) => ({
                          ...prev,
                          state: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orgZip">ZIP Code</Label>
                    <Input
                      id="orgZip"
                      value={organizationSettings.zipCode}
                      onChange={(e) =>
                        setOrganizationSettings((prev) => ({
                          ...prev,
                          zipCode: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveOrganization} disabled={isLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Configure how you receive notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.emailNotifications}
                    onChange={(e) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        emailNotifications: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">SMS Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via SMS
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.smsNotifications}
                    onChange={(e) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        smsNotifications: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Appointment Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      Get reminders for upcoming appointments
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.appointmentReminders}
                    onChange={(e) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        appointmentReminders: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Billing Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Get notified about billing events
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.billingAlerts}
                    onChange={(e) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        billingAlerts: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Weekly Reports</p>
                    <p className="text-sm text-muted-foreground">
                      Receive weekly summary reports
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationSettings.weeklyReports}
                    onChange={(e) =>
                      setNotificationSettings((prev) => ({
                        ...prev,
                        weeklyReports: e.target.checked,
                      }))
                    }
                    className="h-4 w-4"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveNotifications} disabled={isLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardHeader>
              <CardTitle>Billing Configuration</CardTitle>
              <CardDescription>
                Configure billing and invoice settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={billingSettings.currency}
                    onChange={(e) =>
                      setBillingSettings((prev) => ({
                        ...prev,
                        currency: e.target.value,
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    value={billingSettings.taxRate}
                    onChange={(e) =>
                      setBillingSettings((prev) => ({
                        ...prev,
                        taxRate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
                  <Input
                    id="invoicePrefix"
                    value={billingSettings.invoicePrefix}
                    onChange={(e) =>
                      setBillingSettings((prev) => ({
                        ...prev,
                        invoicePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Payment Terms (days)</Label>
                  <Input
                    id="paymentTerms"
                    type="number"
                    value={billingSettings.paymentTerms}
                    onChange={(e) =>
                      setBillingSettings((prev) => ({
                        ...prev,
                        paymentTerms: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveBilling} disabled={isLoading}>
                  <Save className="mr-2 h-4 w-4" />
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email Configuration</CardTitle>
              <CardDescription>
                Configure email providers, SMTP settings, and email preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email Provider Selection */}
              <div className="space-y-2">
                <Label htmlFor="emailProvider">Email Provider</Label>
                <select
                  id="emailProvider"
                  value={emailSettings.provider}
                  onChange={(e) =>
                    setEmailSettings((prev) => ({
                      ...prev,
                      provider: e.target.value,
                    }))
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="smtp">SMTP Server</option>
                  <option value="resend">Resend API</option>
                  <option value="sendgrid">SendGrid API</option>
                </select>
              </div>

              {/* SMTP Configuration */}
              {emailSettings.provider === "smtp" && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">SMTP Configuration</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="smtpHost">SMTP Host</Label>
                        <Input
                          id="smtpHost"
                          placeholder="smtp.example.com"
                          value={emailSettings.smtpHost}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpHost: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="smtpPort">SMTP Port</Label>
                        <Input
                          id="smtpPort"
                          type="number"
                          placeholder="587"
                          value={emailSettings.smtpPort}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpPort: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="smtpUser">SMTP User</Label>
                        <Input
                          id="smtpUser"
                          placeholder="user@example.com"
                          value={emailSettings.smtpUser}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpUser: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="smtpPassword">SMTP Password</Label>
                        <Input
                          id="smtpPassword"
                          type="password"
                          placeholder="•••••••••"
                          value={emailSettings.smtpPassword}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpPassword: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="smtpFrom">From Email</Label>
                        <Input
                          id="smtpFrom"
                          type="email"
                          placeholder="noreply@example.com"
                          value={emailSettings.smtpFrom}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpFrom: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="smtpFromName">From Name</Label>
                        <Input
                          id="smtpFromName"
                          placeholder="Hospital Name"
                          value={emailSettings.smtpFromName}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              smtpFromName: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Resend Configuration */}
              {emailSettings.provider === "resend" && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Resend API Configuration</h3>
                    <div className="space-y-2">
                      <Label htmlFor="resendApiKey">Resend API Key</Label>
                      <Input
                        id="resendApiKey"
                        type="password"
                        placeholder="re_xxxxxxxxx"
                        value={emailSettings.resendApiKey}
                        onChange={(e) =>
                          setEmailSettings((prev) => ({
                            ...prev,
                            resendApiKey: e.target.value,
                          }))
                        }
                      />
                      <p className="text-sm text-muted-foreground">
                        Get your API key from{" "}
                        <a
                          href="https://resend.com/api-keys"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Resend Dashboard
                        </a>
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* SendGrid Configuration */}
              {emailSettings.provider === "sendgrid" && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">SendGrid API Configuration</h3>
                    <div className="space-y-2">
                      <Label htmlFor="sendgridApiKey">SendGrid API Key</Label>
                      <Input
                        id="sendgridApiKey"
                        type="password"
                        placeholder="SG.xxxxxxxx"
                        value={emailSettings.sendgridApiKey}
                        onChange={(e) =>
                          setEmailSettings((prev) => ({
                            ...prev,
                            sendgridApiKey: e.target.value,
                          }))
                        }
                      />
                      <p className="text-sm text-muted-foreground">
                        Get your API key from{" "}
                        <a
                          href="https://app.sendgrid.com/settings/api_keys"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          SendGrid Dashboard
                        </a>
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Email Preferences */}
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Email Preferences</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Enable Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Allow the system to send emails
                    </p>
                  </div>
                  <Checkbox
                    checked={emailSettings.enabled}
                    onCheckedChange={(checked) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        enabled: checked,
                      }))
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Appointment Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      Send reminders before appointments
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Checkbox
                      checked={emailSettings.appointmentReminderEnabled}
                      onCheckedChange={(checked) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          appointmentReminderEnabled: checked,
                        }))
                      }
                    />
                    <Input
                      type="number"
                      min="1"
                      max="168"
                      className="w-24"
                      value={emailSettings.appointmentReminderHours}
                      disabled={!emailSettings.appointmentReminderEnabled}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          appointmentReminderHours: e.target.value,
                        }))
                      }
                    />
                    <span className="text-sm text-muted-foreground">hours</span>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Welcome Emails</p>
                    <p className="text-sm text-muted-foreground">
                      Send welcome email to new users
                    </p>
                  </div>
                  <Checkbox
                    checked={emailSettings.welcomeEmailEnabled}
                    onCheckedChange={(checked) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        welcomeEmailEnabled: checked,
                      }))
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Invoice Emails</p>
                    <p className="text-sm text-muted-foreground">
                      Send invoices to patients
                    </p>
                  </div>
                  <Checkbox
                    checked={emailSettings.invoiceEmailEnabled}
                    onCheckedChange={(checked) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        invoiceEmailEnabled: checked,
                      }))
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Payment Confirmation Emails</p>
                    <p className="text-sm text-muted-foreground">
                      Send payment confirmations
                    </p>
                  </div>
                  <Checkbox
                    checked={emailSettings.paymentConfirmationEnabled}
                    onCheckedChange={(checked) =>
                      setEmailSettings((prev) => ({
                        ...prev,
                        paymentConfirmationEnabled: checked,
                      }))
                    }
                  />
                </div>
              </div>

              {/* Branding */}
              <Separator />
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Email Branding</h3>
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="brandingHospital">Hospital Name</Label>
                      <Input
                        id="brandingHospital"
                        placeholder="Your Hospital Name"
                        value={emailSettings.customBranding?.hospitalName || ""}
                        onChange={(e) =>
                          setEmailSettings((prev) => ({
                            ...prev,
                            customBranding: {
                              ...prev.customBranding,
                              hospitalName: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brandingColor">Primary Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="brandingColor"
                          type="color"
                          className="w-20 h-10"
                          value={emailSettings.customBranding?.primaryColor || "#0891b2"}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              customBranding: {
                                ...prev.customBranding,
                                primaryColor: e.target.value,
                              },
                            }))
                          }
                        />
                        <Input
                          type="text"
                          className="flex-1"
                          value={emailSettings.customBranding?.primaryColor || "#0891b2"}
                          onChange={(e) =>
                            setEmailSettings((prev) => ({
                              ...prev,
                              customBranding: {
                                ...prev.customBranding,
                                primaryColor: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandingLogo">Logo URL</Label>
                    <Input
                      id="brandingLogo"
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={emailSettings.customBranding?.logo || ""}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          customBranding: {
                            ...prev.customBranding,
                            logo: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandingAddress">Address</Label>
                    <Input
                      id="brandingAddress"
                      placeholder="123 Healthcare Street"
                      value={emailSettings.customBranding?.address || ""}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          customBranding: {
                            ...prev.customBranding,
                            address: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="brandingPhone">Phone</Label>
                      <Input
                        id="brandingPhone"
                        type="tel"
                        placeholder="+1 234 567 8900"
                        value={emailSettings.customBranding?.phone || ""}
                        onChange={(e) =>
                          setEmailSettings((prev) => ({
                            ...prev,
                            customBranding: {
                              ...prev.customBranding,
                              phone: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brandingEmail">Email</Label>
                      <Input
                        id="brandingEmail"
                        type="email"
                        placeholder="info@example.com"
                        value={emailSettings.customBranding?.email || ""}
                        onChange={(e) =>
                          setEmailSettings((prev) => ({
                            ...prev,
                            customBranding: {
                              ...prev.customBranding,
                              email: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brandingFooter">Footer Text</Label>
                    <Input
                      id="brandingFooter"
                      placeholder="Thank you for choosing us"
                      value={emailSettings.customBranding?.footerText || ""}
                      onChange={(e) =>
                        setEmailSettings((prev) => ({
                          ...prev,
                          customBranding: {
                            ...prev.customBranding,
                            footerText: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4 justify-end">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection}
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${isTestingConnection ? "animate-spin" : ""}`} />
                  {isTestingConnection ? "Testing..." : "Test Connection"}
                </Button>
                <Button
                  onClick={handleSaveEmailSettings}
                  disabled={isLoadingEmail}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isLoadingEmail ? "Saving..." : "Save Changes"}
                </Button>
              </div>

              {/* Email Logs Section */}
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Email Logs</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowLogs(!showLogs);
                      if (!showLogs) {
                        loadEmailLogs();
                      }
                    }}
                  >
                    <Database className="mr-2 h-4 w-4" />
                    {showLogs ? "Hide Logs" : "View Logs"}
                  </Button>
                </div>

                {showLogs && (
                  <div className="space-y-2 rounded-lg border p-4 bg-muted">
                    {emailLogs.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">
                        No email logs found
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {emailLogs.map((log: any) => (
                          <div
                            key={log.id}
                            className="flex items-start justify-between border-b pb-2 last:border-0"
                          >
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">{log.template}</span>
                                <span
                                  className={`px-2 py-0.5 rounded text-xs ${
                                    log.status === "SENT"
                                      ? "bg-green-100 text-green-800"
                                      : log.status === "FAILED"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-yellow-100 text-yellow-800"
                                  }`}
                                >
                                  {log.status}
                                </span>
                              </div>
                              <p className="text-sm">{log.to}</p>
                              <p className="text-xs text-muted-foreground">{log.subject}</p>
                              {log.errorMessage && (
                                <p className="text-xs text-red-600">{log.errorMessage}</p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                {new Date(log.createdAt).toLocaleString()}
                              </p>
                            </div>
                            {log.status === "FAILED" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleResendEmail(log.id)}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage security and access control settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Button variant="outline">Enable</Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Session Timeout</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically log out after inactivity
                    </p>
                  </div>
                  <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="15">15 minutes</option>
                    <option value="30" selected>30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                  </select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Password Requirements</p>
                    <p className="text-sm text-muted-foreground">
                      Configure password complexity rules
                    </p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}