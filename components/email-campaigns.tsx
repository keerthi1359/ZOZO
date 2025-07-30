"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Mail, Send, Edit, Trash2, Plus, Wand2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"

interface EmailCampaignsProps {
  userType: "user" | "admin"
}

export default function EmailCampaigns({ userType }: EmailCampaignsProps) {
  const [campaigns, setCampaigns] = useState([
    {
      id: 1,
      name: "Welcome Series",
      subject: "Welcome to our platform!",
      status: "active",
      recipients: 1247,
      openRate: "68%",
      clickRate: "12%",
      content: "Welcome to our amazing platform! We're excited to have you on board.",
    },
    {
      id: 2,
      name: "Product Launch",
      subject: "Introducing our new feature",
      status: "draft",
      recipients: 0,
      openRate: "0%",
      clickRate: "0%",
      content: "We're thrilled to announce our latest product feature...",
    },
  ])

  const [newCampaign, setNewCampaign] = useState({
    name: "",
    subject: "",
    content: "",
    template: "newsletter",
    title: "",
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [sendProgress, setSendProgress] = useState(0)
  const [selectedEmails, setSelectedEmails] = useState<string[]>([])

  // Mock email list from uploaded data
  const [emailList] = useState([
    "john@example.com",
    "sarah@example.com",
    "mike@example.com",
    "lisa@example.com",
    "david@example.com",
  ])

  const generateEmailContent = async () => {
    if (!newCampaign.title) return

    setIsGenerating(true)

    try {
      const response = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newCampaign.title,
          template: newCampaign.template,
        }),
      })

      const data = await response.json()

      setNewCampaign({
        ...newCampaign,
        subject: data.subject,
        content: data.content,
        name: newCampaign.title,
      })
    } catch (error) {
      console.error("Error generating email:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const sendEmailCampaign = async (campaignId: number) => {
    const campaign = campaigns.find((c) => c.id === campaignId)
    if (!campaign) return

    setIsSending(true)
    setSendProgress(0)

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: campaign.subject,
          content: campaign.content,
          recipients: selectedEmails.length > 0 ? selectedEmails : emailList,
        }),
      })

      // Simulate progress
      const interval = setInterval(() => {
        setSendProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            setIsSending(false)
            // Update campaign status
            setCampaigns(
              campaigns.map((c) =>
                c.id === campaignId
                  ? { ...c, status: "sent", recipients: selectedEmails.length || emailList.length }
                  : c,
              ),
            )
            return 100
          }
          return prev + 20
        })
      }, 500)
    } catch (error) {
      console.error("Error sending email:", error)
      setIsSending(false)
    }
  }

  const handleCreateCampaign = () => {
    const campaign = {
      id: campaigns.length + 1,
      name: newCampaign.name,
      subject: newCampaign.subject,
      content: newCampaign.content,
      status: "draft",
      recipients: 0,
      openRate: "0%",
      clickRate: "0%",
    }
    setCampaigns([...campaigns, campaign])
    setNewCampaign({ name: "", subject: "", content: "", template: "newsletter", title: "" })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Email Campaigns</h2>
          <p className="text-gray-600">Create AI-generated email campaigns and send to your lists</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Create AI-Generated Campaign</DialogTitle>
              <DialogDescription>Enter a title and let AI generate your email content</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email-title">Email Title/Topic</Label>
                  <Input
                    id="email-title"
                    placeholder="e.g., Product Launch Announcement"
                    value={newCampaign.title}
                    onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template">Template Type</Label>
                  <Select
                    value={newCampaign.template}
                    onValueChange={(value) => setNewCampaign({ ...newCampaign, template: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newsletter">Newsletter</SelectItem>
                      <SelectItem value="promotion">Promotional</SelectItem>
                      <SelectItem value="event">Event Invitation</SelectItem>
                      <SelectItem value="welcome">Welcome Series</SelectItem>
                      <SelectItem value="announcement">Announcement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={generateEmailContent} disabled={!newCampaign.title || isGenerating} className="w-full">
                <Wand2 className="h-4 w-4 mr-2" />
                {isGenerating ? "Generating..." : "Generate Email Content"}
              </Button>

              {(newCampaign.subject || newCampaign.content) && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject Line (Editable)</Label>
                    <Input
                      id="subject"
                      value={newCampaign.subject}
                      onChange={(e) => setNewCampaign({ ...newCampaign, subject: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content">Email Content (Editable)</Label>
                    <Textarea
                      id="content"
                      rows={8}
                      value={newCampaign.content}
                      onChange={(e) => setNewCampaign({ ...newCampaign, content: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline">Save as Draft</Button>
                <Button onClick={handleCreateCampaign} disabled={!newCampaign.subject || !newCampaign.content}>
                  Create Campaign
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Email List Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Email Recipients</CardTitle>
          <CardDescription>Select email addresses to send campaigns to</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {emailList.map((email, index) => (
              <label key={index} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedEmails.includes(email)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedEmails([...selectedEmails, email])
                    } else {
                      setSelectedEmails(selectedEmails.filter((e) => e !== email))
                    }
                  }}
                  className="rounded"
                />
                <span className="text-sm">{email}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={() => setSelectedEmails(emailList)}>
              Select All
            </Button>
            <Button variant="outline" onClick={() => setSelectedEmails([])}>
              Clear All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sending Progress */}
      {isSending && (
        <Alert>
          <Mail className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>Sending email campaign...</p>
              <Progress value={sendProgress} className="w-full" />
              <p className="text-sm">{sendProgress}% complete</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Campaign List */}
      <div className="grid gap-6">
        {campaigns.map((campaign) => (
          <Card key={campaign.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    {campaign.name}
                  </CardTitle>
                  <CardDescription>{campaign.subject}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      campaign.status === "active" ? "default" : campaign.status === "sent" ? "secondary" : "outline"
                    }
                  >
                    {campaign.status}
                  </Badge>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  {userType === "admin" && (
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{campaign.recipients}</p>
                  <p className="text-sm text-gray-600">Recipients</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{campaign.openRate}</p>
                  <p className="text-sm text-gray-600">Open Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{campaign.clickRate}</p>
                  <p className="text-sm text-gray-600">Click Rate</p>
                </div>
                <div className="text-center">
                  <Button
                    className="w-full"
                    onClick={() => sendEmailCampaign(campaign.id)}
                    disabled={isSending || campaign.status === "sent"}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {campaign.status === "sent" ? "Sent" : "Send"}
                  </Button>
                </div>
              </div>

              {/* Preview Content */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 line-clamp-3">{campaign.content}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
