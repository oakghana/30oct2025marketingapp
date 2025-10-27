"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, MessageSquare, Save } from "lucide-react"

export default function SettingsPage() {
  const [smtpSettings, setSmtpSettings] = useState({
    host: "smtp.gmail.com",
    port: "587",
    username: "noreply@qcc.com",
    password: "",
    fromEmail: "noreply@qcc.com",
    fromName: "QCC Marketing App",
  })

  const [twilioSettings, setTwilioSettings] = useState({
    accountSid: "",
    authToken: "",
    phoneNumber: "",
    defaultMessage: "Payment reminder from QCC: Your invoice is due. Please make payment at your earliest convenience.",
  })

  const handleSaveSmtp = () => {
    console.log("[v0] Saving SMTP settings:", smtpSettings)
    alert("SMTP settings saved successfully!")
  }

  const handleSaveTwilio = () => {
    console.log("[v0] Saving Twilio settings:", twilioSettings)
    alert("Twilio settings saved successfully!")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">System Settings</h1>
        <p className="text-muted-foreground mt-1">Configure SMTP, Twilio, and system integrations</p>
      </div>

      <Tabs defaultValue="smtp" className="space-y-6">
        <TabsList>
          <TabsTrigger value="smtp">
            <Mail className="mr-2 h-4 w-4" />
            SMTP Configuration
          </TabsTrigger>
          <TabsTrigger value="twilio">
            <MessageSquare className="mr-2 h-4 w-4" />
            Twilio SMS
          </TabsTrigger>
        </TabsList>

        <TabsContent value="smtp">
          <Card>
            <CardHeader>
              <CardTitle>SMTP Email Configuration</CardTitle>
              <CardDescription>Configure email server settings for sending notifications and reminders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtpHost">SMTP Host *</Label>
                  <Input
                    id="smtpHost"
                    value={smtpSettings.host}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, host: e.target.value })}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPort">SMTP Port *</Label>
                  <Input
                    id="smtpPort"
                    value={smtpSettings.port}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, port: e.target.value })}
                    placeholder="587"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpUsername">SMTP Username *</Label>
                <Input
                  id="smtpUsername"
                  value={smtpSettings.username}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, username: e.target.value })}
                  placeholder="your-email@domain.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpPassword">SMTP Password *</Label>
                <Input
                  id="smtpPassword"
                  type="password"
                  value={smtpSettings.password}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, password: e.target.value })}
                  placeholder="Enter SMTP password"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fromEmail">From Email *</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={smtpSettings.fromEmail}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, fromEmail: e.target.value })}
                    placeholder="noreply@qcc.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fromName">From Name *</Label>
                  <Input
                    id="fromName"
                    value={smtpSettings.fromName}
                    onChange={(e) => setSmtpSettings({ ...smtpSettings, fromName: e.target.value })}
                    placeholder="QCC Marketing App"
                  />
                </div>
              </div>

              <Button onClick={handleSaveSmtp} className="mt-4">
                <Save className="mr-2 h-4 w-4" />
                Save SMTP Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="twilio">
          <Card>
            <CardHeader>
              <CardTitle>Twilio SMS Configuration</CardTitle>
              <CardDescription>Configure Twilio settings for sending SMS notifications to clients</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountSid">Account SID *</Label>
                <Input
                  id="accountSid"
                  value={twilioSettings.accountSid}
                  onChange={(e) => setTwilioSettings({ ...twilioSettings, accountSid: e.target.value })}
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="authToken">Auth Token *</Label>
                <Input
                  id="authToken"
                  type="password"
                  value={twilioSettings.authToken}
                  onChange={(e) => setTwilioSettings({ ...twilioSettings, authToken: e.target.value })}
                  placeholder="Enter Twilio auth token"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Twilio Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  value={twilioSettings.phoneNumber}
                  onChange={(e) => setTwilioSettings({ ...twilioSettings, phoneNumber: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="defaultMessage">Default SMS Message Template</Label>
                <textarea
                  id="defaultMessage"
                  value={twilioSettings.defaultMessage}
                  onChange={(e) => setTwilioSettings({ ...twilioSettings, defaultMessage: e.target.value })}
                  className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Enter default SMS message template"
                />
                <p className="text-xs text-muted-foreground">
                  This message will be used for payment reminders to defaulting clients
                </p>
              </div>

              <Button onClick={handleSaveTwilio} className="mt-4">
                <Save className="mr-2 h-4 w-4" />
                Save Twilio Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
