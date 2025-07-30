"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Calendar,
  MapPin,
  Users,
  Plus,
  Edit,
  Trash2,
  Bell,
  QrCode,
  Wand2,
  Share2,
  Copy,
  ExternalLink,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/hooks/use-toast"

interface EventManagementProps {
  userType: "user" | "admin"
}

export default function EventManagement({ userType }: EventManagementProps) {
  const [events, setEvents] = useState([
    {
      id: 1,
      name: "Product Launch Webinar",
      date: "2024-02-15",
      time: "14:00",
      location: "Online",
      registrations: 156,
      capacity: 500,
      status: "upcoming",
      type: "webinar",
      description:
        "Join us for an exclusive look at our latest product innovations and features that will transform your workflow.",
      feedbackFormId: "form_1",
      feedbackQrCode:
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://feedback.example.com/form_1",
      feedbackUrl: "https://feedback.example.com/form_1",
      registrationFormId: "reg_1",
      registrationQrCode:
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://register.example.com/reg_1",
      registrationUrl: "https://register.example.com/reg_1",
    },
    {
      id: 2,
      name: "Marketing Workshop",
      date: "2024-02-20",
      time: "10:00",
      location: "Conference Center",
      registrations: 89,
      capacity: 100,
      status: "upcoming",
      type: "workshop",
      description:
        "Learn advanced marketing strategies and hands-on techniques from industry experts in this interactive workshop.",
      feedbackFormId: "form_2",
      feedbackQrCode:
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://feedback.example.com/form_2",
      feedbackUrl: "https://feedback.example.com/form_2",
      registrationFormId: "reg_2",
      registrationQrCode:
        "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://register.example.com/reg_2",
      registrationUrl: "https://register.example.com/reg_2",
    },
  ])

  const [newEvent, setNewEvent] = useState({
    name: "",
    date: "",
    time: "",
    location: "",
    description: "",
    capacity: "",
    type: "webinar",
  })

  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false)
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false)
  const [isSendingReminder, setIsSendingReminder] = useState(false)
  const [reminderProgress, setReminderProgress] = useState(0)

  // Mock email list
  const [emailList] = useState([
    "john@example.com",
    "sarah@example.com",
    "mike@example.com",
    "lisa@example.com",
    "david@example.com",
  ])

  const generateEventDescription = async () => {
    if (!newEvent.name || !newEvent.type) {
      toast({
        title: "Missing Information",
        description: "Please enter event name and select event type first",
        variant: "destructive",
      })
      return
    }

    setIsGeneratingDescription(true)

    try {
      const response = await fetch("/api/generate-event-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: newEvent.name,
          eventType: newEvent.type,
          eventDate: newEvent.date,
          eventTime: newEvent.time,
          eventLocation: newEvent.location,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setNewEvent({
          ...newEvent,
          description: data.description,
        })
        toast({
          title: "Description Generated",
          description: "AI has generated a compelling event description for you!",
        })
      } else {
        throw new Error(data.error || "Failed to generate description")
      }
    } catch (error) {
      console.error("Error generating description:", error)
      toast({
        title: "Generation Failed",
        description: "Failed to generate description. Please try again or write one manually.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingDescription(false)
    }
  }

  const generateFeedbackForm = async (eventId: number) => {
    const event = events.find((e) => e.id === eventId)
    if (!event) return

    setIsGeneratingFeedback(true)

    try {
      const response = await fetch("/api/generate-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: event.name,
          eventType: event.type,
          eventDate: event.date,
        }),
      })

      const data = await response.json()

      // Generate QR code for the feedback form
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data.formUrl)}`

      // Update event with feedback form details
      setEvents(
        events.map((e) =>
          e.id === eventId
            ? { ...e, feedbackFormId: data.formId, feedbackQrCode: qrCodeUrl, feedbackUrl: data.formUrl }
            : e,
        ),
      )

      // Send feedback form via email
      await fetch("/api/send-feedback-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: event.name,
          formUrl: data.formUrl,
          qrCodeUrl: qrCodeUrl,
          recipients: emailList,
        }),
      })

      toast({
        title: "Feedback Form Generated",
        description: "Feedback form created and sent to attendees!",
      })
    } catch (error) {
      console.error("Error generating feedback form:", error)
      toast({
        title: "Generation Failed",
        description: "Failed to generate feedback form. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingFeedback(false)
    }
  }

  const sendEventReminder = async (eventId: number) => {
    const event = events.find((e) => e.id === eventId)
    if (!event) return

    setIsSendingReminder(true)
    setReminderProgress(0)

    try {
      const response = await fetch("/api/send-reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: event.name,
          eventDate: event.date,
          eventTime: event.time,
          eventLocation: event.location,
          recipients: emailList,
        }),
      })

      // Simulate progress
      const interval = setInterval(() => {
        setReminderProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            setIsSendingReminder(false)
            toast({
              title: "Reminders Sent",
              description: `Event reminders sent to ${emailList.length} recipients!`,
            })
            return 100
          }
          return prev + 25
        })
      }, 500)
    } catch (error) {
      console.error("Error sending reminder:", error)
      setIsSendingReminder(false)
      toast({
        title: "Send Failed",
        description: "Failed to send reminders. Please try again.",
        variant: "destructive",
      })
    }
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied!",
        description: `${type} copied to clipboard`,
      })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const shareOnSocialMedia = (event: any, platform: string) => {
    const eventUrl = event.registrationUrl
    const eventText = `Join me at ${event.name} on ${event.date}! ${event.description.substring(0, 100)}...`

    let shareUrl = ""

    switch (platform) {
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(eventText)}&url=${encodeURIComponent(eventUrl)}`
        break
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}&quote=${encodeURIComponent(eventText)}`
        break
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}&summary=${encodeURIComponent(eventText)}`
        break
      case "whatsapp":
        shareUrl = `https://wa.me/?text=${encodeURIComponent(eventText + " " + eventUrl)}`
        break
      case "telegram":
        shareUrl = `https://t.me/share/url?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent(eventText)}`
        break
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400")
    }
  }

  const handleCreateEvent = async () => {
    // Generate registration form automatically
    const registrationFormId = `reg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const registrationUrl = `https://register.example.com/${registrationFormId}`
    const registrationQrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(registrationUrl)}`

    const event = {
      id: events.length + 1,
      name: newEvent.name,
      date: newEvent.date,
      time: newEvent.time,
      location: newEvent.location,
      description: newEvent.description,
      registrations: 0,
      capacity: Number.parseInt(newEvent.capacity),
      status: "upcoming",
      type: newEvent.type,
      feedbackFormId: "",
      feedbackQrCode: "",
      feedbackUrl: "",
      registrationFormId,
      registrationQrCode,
      registrationUrl,
    }

    setEvents([...events, event])

    // Auto-generate feedback form for new event
    setTimeout(() => {
      generateFeedbackForm(event.id)
    }, 1000)

    setNewEvent({ name: "", date: "", time: "", location: "", description: "", capacity: "", type: "webinar" })

    toast({
      title: "Event Created",
      description: "Event created successfully with registration and feedback forms!",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Event Management</h2>
          <p className="text-gray-600">Create events with registration forms, QR codes, and social sharing</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
              <DialogDescription>
                Set up a new event with AI-generated description and automated features
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="event-name">Event Name</Label>
                  <Input
                    id="event-name"
                    placeholder="Enter event name"
                    value={newEvent.name}
                    onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-type">Event Type</Label>
                  <select
                    id="event-type"
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="webinar">Webinar</option>
                    <option value="workshop">Workshop</option>
                    <option value="conference">Conference</option>
                    <option value="meetup">Meetup</option>
                    <option value="seminar">Seminar</option>
                    <option value="training">Training Session</option>
                    <option value="networking">Networking Event</option>
                    <option value="product-launch">Product Launch</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="event-date">Date</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-time">Time</Label>
                  <Input
                    id="event-time"
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    placeholder="Max attendees"
                    value={newEvent.capacity}
                    onChange={(e) => setNewEvent({ ...newEvent, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="Event location (e.g., Online, Conference Center, etc.)"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                />
              </div>

              {/* AI Description Generation Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Event Description</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateEventDescription}
                    disabled={!newEvent.name || !newEvent.type || isGeneratingDescription}
                  >
                    <Wand2 className="h-4 w-4 mr-2" />
                    {isGeneratingDescription ? "Generating..." : "Generate with AI"}
                  </Button>
                </div>
                <Textarea
                  id="description"
                  placeholder="Event description will be generated here, or you can write your own..."
                  rows={6}
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                />
                {isGeneratingDescription && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span>AI is generating a compelling event description...</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">Save as Draft</Button>
                <Button onClick={handleCreateEvent} disabled={!newEvent.name || !newEvent.description}>
                  Create Event
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reminder Sending Progress */}
      {isSendingReminder && (
        <Alert>
          <Bell className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>Sending event reminders...</p>
              <Progress value={reminderProgress} className="w-full" />
              <p className="text-sm">{reminderProgress}% complete</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Event List */}
      <div className="grid gap-6">
        {events.map((event) => (
          <Card key={event.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {event.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {event.date} at {event.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {event.location}
                    </span>
                    <Badge variant="outline">{event.type}</Badge>
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={event.status === "upcoming" ? "default" : "secondary"}>{event.status}</Badge>

                  {/* Social Media Share Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(event, "twitter")}>
                        Share on Twitter
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(event, "facebook")}>
                        Share on Facebook
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(event, "linkedin")}>
                        Share on LinkedIn
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(event, "whatsapp")}>
                        Share on WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(event, "telegram")}>
                        Share on Telegram
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sendEventReminder(event.id)}
                    disabled={isSendingReminder}
                  >
                    <Bell className="h-4 w-4" />
                  </Button>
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
              {/* Event Description */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">{event.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{event.registrations}</p>
                  <p className="text-sm text-gray-600">Registered</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{event.capacity}</p>
                  <p className="text-sm text-gray-600">Capacity</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {Math.round((event.registrations / event.capacity) * 100)}%
                  </p>
                  <p className="text-sm text-gray-600">Fill Rate</p>
                </div>
              </div>

              {/* Registration Section */}
              <div className="border rounded-lg p-4 mb-4 bg-blue-50">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-blue-900">Event Registration</h4>
                  <img
                    src={event.registrationQrCode || "/placeholder.svg"}
                    alt="Registration QR Code"
                    className="w-16 h-16"
                  />
                </div>
                <div className="flex gap-2 mb-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(event.registrationUrl, "Registration link")}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy Link
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.open(event.registrationUrl, "_blank")}>
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open Form
                  </Button>
                </div>
                <p className="text-xs text-blue-700">Registration URL: {event.registrationUrl}</p>
              </div>

              {/* Feedback Form Section */}
              <div className="border rounded-lg p-4 mb-4 bg-green-50">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-green-900">Feedback Form</h4>
                  {event.feedbackQrCode && (
                    <img
                      src={event.feedbackQrCode || "/placeholder.svg"}
                      alt="Feedback QR Code"
                      className="w-16 h-16"
                    />
                  )}
                </div>
                {event.feedbackUrl && (
                  <div className="flex gap-2 mb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(event.feedbackUrl, "Feedback link")}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy Link
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.open(event.feedbackUrl, "_blank")}>
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Open Form
                    </Button>
                  </div>
                )}
                {event.feedbackUrl && <p className="text-xs text-green-700">Feedback URL: {event.feedbackUrl}</p>}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent">
                  <Users className="h-4 w-4 mr-2" />
                  View Registrations
                </Button>
                <Button className="flex-1" onClick={() => sendEventReminder(event.id)} disabled={isSendingReminder}>
                  <Bell className="h-4 w-4 mr-2" />
                  Send Reminder
                </Button>
                <Button
                  variant="outline"
                  onClick={() => generateFeedbackForm(event.id)}
                  disabled={isGeneratingFeedback}
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  {event.feedbackFormId ? "Update Form" : "Generate Form"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
