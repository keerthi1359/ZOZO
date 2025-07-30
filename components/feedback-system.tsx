"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Star, MessageSquare, Send, Plus, Eye, Copy, ExternalLink, Share2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "@/hooks/use-toast"

interface FeedbackSystemProps {
  userType: "user" | "admin"
}

export default function FeedbackSystem({ userType }: FeedbackSystemProps) {
  const [feedbackForms, setFeedbackForms] = useState([
    {
      id: 1,
      name: "Event Feedback Form",
      event: "Product Launch Webinar",
      responses: 45,
      avgRating: 4.2,
      status: "active",
      created: "2024-01-10",
      formUrl: "https://feedback.example.com/form_1",
      qrCode: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://feedback.example.com/form_1",
    },
    {
      id: 2,
      name: "Newsletter Satisfaction",
      event: "Monthly Newsletter",
      responses: 128,
      avgRating: 3.8,
      status: "active",
      created: "2024-01-05",
      formUrl: "https://feedback.example.com/form_2",
      qrCode: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://feedback.example.com/form_2",
    },
  ])

  const [newForm, setNewForm] = useState({
    name: "",
    description: "",
    questions: [""],
    eventId: "",
  })

  const [feedbackResponses] = useState([
    {
      id: 1,
      formName: "Event Feedback Form",
      respondent: "john@example.com",
      rating: 5,
      comment: "Great webinar! Very informative and well-presented.",
      submitted: "2024-01-15 14:30",
    },
    {
      id: 2,
      formName: "Event Feedback Form",
      respondent: "sarah@example.com",
      rating: 4,
      comment: "Good content, but could use more interactive elements.",
      submitted: "2024-01-15 15:45",
    },
    {
      id: 3,
      formName: "Newsletter Satisfaction",
      respondent: "mike@example.com",
      rating: 3,
      comment: "Content is okay, but too frequent emails.",
      submitted: "2024-01-14 09:20",
    },
  ])

  const handleCreateForm = () => {
    // Generate form URL and QR code
    const formId = `form_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const formUrl = `https://feedback.example.com/${formId}`
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(formUrl)}`

    const form = {
      id: feedbackForms.length + 1,
      name: newForm.name,
      event: "New Event",
      responses: 0,
      avgRating: 0,
      status: "draft",
      created: new Date().toISOString().split("T")[0],
      formUrl,
      qrCode,
    }
    setFeedbackForms([...feedbackForms, form])
    setNewForm({ name: "", description: "", questions: [""], eventId: "" })

    toast({
      title: "Form Created",
      description: "Feedback form created successfully with QR code and shareable link!",
    })
  }

  const addQuestion = () => {
    setNewForm({
      ...newForm,
      questions: [...newForm.questions, ""],
    })
  }

  const updateQuestion = (index: number, value: string) => {
    const updatedQuestions = [...newForm.questions]
    updatedQuestions[index] = value
    setNewForm({ ...newForm, questions: updatedQuestions })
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

  const shareOnSocialMedia = (form: any, platform: string) => {
    const formUrl = form.formUrl
    const shareText = `Please share your feedback for ${form.event}. Your input helps us improve!`

    let shareUrl = ""

    switch (platform) {
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(formUrl)}`
        break
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(formUrl)}&quote=${encodeURIComponent(shareText)}`
        break
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(formUrl)}&summary=${encodeURIComponent(shareText)}`
        break
      case "whatsapp":
        shareUrl = `https://wa.me/?text=${encodeURIComponent(shareText + " " + formUrl)}`
        break
      case "telegram":
        shareUrl = `https://t.me/share/url?url=${encodeURIComponent(formUrl)}&text=${encodeURIComponent(shareText)}`
        break
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400")
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
    ))
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Feedback System</h2>
          <p className="text-gray-600">Create and manage feedback forms with QR codes and social sharing</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Feedback Form
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Feedback Form</DialogTitle>
              <DialogDescription>Design a custom feedback form with automatic QR code generation</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="form-name">Form Name</Label>
                <Input
                  id="form-name"
                  placeholder="Enter form name"
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Form description..."
                  value={newForm.description}
                  onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="event">Associated Event</Label>
                <Select value={newForm.eventId} onValueChange={(value) => setNewForm({ ...newForm, eventId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an event" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Product Launch Webinar</SelectItem>
                    <SelectItem value="2">Marketing Workshop</SelectItem>
                    <SelectItem value="3">Monthly Newsletter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Custom Questions</Label>
                {newForm.questions.map((question, index) => (
                  <Input
                    key={index}
                    placeholder={`Question ${index + 1}`}
                    value={question}
                    onChange={(e) => updateQuestion(index, e.target.value)}
                  />
                ))}
                <Button type="button" variant="outline" onClick={addQuestion}>
                  Add Question
                </Button>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline">Save as Draft</Button>
                <Button onClick={handleCreateForm}>Create Form</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Feedback Forms */}
      <div className="grid gap-6">
        {feedbackForms.map((form) => (
          <Card key={form.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    {form.name}
                  </CardTitle>
                  <CardDescription>Associated with: {form.event}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={form.status === "active" ? "default" : "secondary"}>{form.status}</Badge>

                  {/* Social Media Share Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(form, "twitter")}>
                        Share on Twitter
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(form, "facebook")}>
                        Share on Facebook
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(form, "linkedin")}>
                        Share on LinkedIn
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(form, "whatsapp")}>
                        Share on WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareOnSocialMedia(form, "telegram")}>
                        Share on Telegram
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{form.responses}</p>
                  <p className="text-sm text-gray-600">Responses</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <p className="text-2xl font-bold text-gray-900">{form.avgRating}</p>
                    <div className="flex">{renderStars(Math.round(form.avgRating))}</div>
                  </div>
                  <p className="text-sm text-gray-600">Avg Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{form.created}</p>
                  <p className="text-sm text-gray-600">Created</p>
                </div>
              </div>

              {/* Form Links and QR Code Section */}
              <div className="border rounded-lg p-4 mb-4 bg-purple-50">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-purple-900">Feedback Form Access</h4>
                  <img src={form.qrCode || "/placeholder.svg"} alt="Feedback QR Code" className="w-16 h-16" />
                </div>
                <div className="flex gap-2 mb-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(form.formUrl, "Feedback form link")}
                  >
                    <Copy className="h-4 w-4 mr-1" />
                    Copy Link
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.open(form.formUrl, "_blank")}>
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open Form
                  </Button>
                </div>
                <p className="text-xs text-purple-700">Form URL: {form.formUrl}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Feedback */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
          <CardDescription>Latest responses from your feedback forms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {feedbackResponses.map((response) => (
              <div key={response.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium">{response.formName}</h4>
                    <p className="text-sm text-gray-600">{response.respondent}</p>
                  </div>
                  <div className="flex items-center gap-1">{renderStars(response.rating)}</div>
                </div>
                <p className="text-gray-700 mb-2">{response.comment}</p>
                <p className="text-xs text-gray-500">{response.submitted}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
