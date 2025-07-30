"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, Calendar, Upload, Users, LogOut, Share2, Bell } from "lucide-react"
import EmailCampaigns from "@/components/email-campaigns"
import EventManagement from "@/components/event-management"
import Analytics from "@/components/analytics"
import DataUpload from "@/components/data-upload"
import FeedbackSystem from "@/components/feedback-system"
import SocialMediaManager from "@/components/social-media-manager"
import ChatBot from "@/components/chatbot"
import NotificationCenter from "@/components/notification-center"

export default function Dashboard() {
  const [userType, setUserType] = useState<"user" | "admin">("user")
  const [activeTab, setActiveTab] = useState("overview")
  const [showNotifications, setShowNotifications] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    const storedUserType = localStorage.getItem("userType") as "user" | "admin"

    if (!isAuthenticated) {
      router.push("/")
      return
    }

    if (storedUserType) {
      setUserType(storedUserType)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userType")
    router.push("/")
  }

  const stats = [
    {
      title: "Total Campaigns",
      value: "24",
      icon: Mail,
      color: "text-blue-600",
      bgColor: "bg-gradient-to-r from-blue-500 to-cyan-500",
      change: "+12%",
    },
    {
      title: "Active Events",
      value: "8",
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-gradient-to-r from-green-500 to-emerald-500",
      change: "+25%",
    },
    {
      title: "Email Subscribers",
      value: "1,247",
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-gradient-to-r from-purple-500 to-pink-500",
      change: "+8%",
    },
    {
      title: "Social Posts",
      value: "156",
      icon: Share2,
      color: "text-orange-600",
      bgColor: "bg-gradient-to-r from-orange-500 to-red-500",
      change: "+18%",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                AI Marketing Suite
              </h1>
              <span
                className={`ml-3 px-3 py-1 text-xs rounded-full font-medium ${
                  userType === "admin"
                    ? "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                }`}
              >
                {userType === "admin" ? "Admin" : "User"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative hover:bg-purple-100"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="border-purple-200 hover:bg-purple-50 bg-transparent"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Notification Center */}
      {showNotifications && <NotificationCenter onClose={() => setShowNotifications(false)} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 lg:w-fit bg-white/50 backdrop-blur-sm border border-white/20">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="campaigns"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Campaigns
            </TabsTrigger>
            <TabsTrigger
              value="events"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white"
            >
              Events
            </TabsTrigger>
            <TabsTrigger
              value="social"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white"
            >
              Social Media
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white"
            >
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="upload"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
            >
              Data Upload
            </TabsTrigger>
            <TabsTrigger
              value="feedback"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-rose-500 data-[state=active]:text-white"
            >
              Feedback
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <Card
                  key={index}
                  className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <CardContent className="p-0">
                    <div className={`${stat.bgColor} p-6 text-white`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 text-sm font-medium">{stat.title}</p>
                          <p className="text-3xl font-bold text-white">{stat.value}</p>
                          <div className="flex items-center mt-2">
                            <span className="text-white/90 text-sm font-medium">{stat.change}</span>
                          </div>
                        </div>
                        <stat.icon className="h-8 w-8 text-white/80" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50">
                <CardHeader>
                  <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Latest marketing activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Newsletter Campaign Sent</p>
                        <p className="text-sm text-gray-600">2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-lg bg-green-50 border border-green-100">
                      <Calendar className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">Event Registration Opened</p>
                        <p className="text-sm text-gray-600">5 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-lg bg-purple-50 border border-purple-100">
                      <Share2 className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium">Social Post Published</p>
                        <p className="text-sm text-gray-600">1 day ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-purple-50">
                <CardHeader>
                  <CardTitle className="text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Quick Actions
                  </CardTitle>
                  <CardDescription>Common tasks and shortcuts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full justify-start bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white border-0"
                    onClick={() => setActiveTab("campaigns")}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Create Email Campaign
                  </Button>
                  <Button
                    className="w-full justify-start bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0"
                    onClick={() => setActiveTab("events")}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Event
                  </Button>
                  <Button
                    className="w-full justify-start bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0"
                    onClick={() => setActiveTab("social")}
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Create Social Post
                  </Button>
                  <Button
                    className="w-full justify-start bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white border-0"
                    onClick={() => setActiveTab("upload")}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Email List
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="campaigns">
            <EmailCampaigns userType={userType} />
          </TabsContent>

          <TabsContent value="events">
            <EventManagement userType={userType} />
          </TabsContent>

          <TabsContent value="social">
            <SocialMediaManager userType={userType} />
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics userType={userType} />
          </TabsContent>

          <TabsContent value="upload">
            <DataUpload userType={userType} />
          </TabsContent>

          <TabsContent value="feedback">
            <FeedbackSystem userType={userType} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Chat Button */}
      <ChatBot />
    </div>
  )
}
