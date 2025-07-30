"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Mail,
  Users,
  Calendar,
  MousePointer,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface AnalyticsProps {
  userType: "user" | "admin"
}

const emailData = [
  { month: "Jan", sent: 1200, opened: 800, clicked: 150 },
  { month: "Feb", sent: 1500, opened: 1020, clicked: 200 },
  { month: "Mar", sent: 1800, opened: 1260, clicked: 280 },
  { month: "Apr", sent: 1600, opened: 1120, clicked: 240 },
  { month: "May", sent: 2000, opened: 1400, clicked: 350 },
  { month: "Jun", sent: 2200, opened: 1540, clicked: 420 },
]

const eventData = [
  { name: "Webinars", value: 45, color: "#8884d8" },
  { name: "Workshops", value: 30, color: "#82ca9d" },
  { name: "Conferences", value: 15, color: "#ffc658" },
  { name: "Meetups", value: 10, color: "#ff7300" },
]

const subscriberGrowth = [
  { month: "Jan", subscribers: 1000 },
  { month: "Feb", subscribers: 1150 },
  { month: "Mar", subscribers: 1300 },
  { month: "Apr", subscribers: 1420 },
  { month: "May", subscribers: 1580 },
  { month: "Jun", subscribers: 1750 },
]

export default function Analytics({ userType }: AnalyticsProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  const metrics = [
    {
      title: "Total Emails Sent",
      value: "12,500",
      change: "+12%",
      trend: "up",
      icon: Mail,
      color: "text-blue-600",
      bgColor: "bg-gradient-to-r from-blue-500 to-cyan-500",
    },
    {
      title: "Active Subscribers",
      value: "1,750",
      change: "+8%",
      trend: "up",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-gradient-to-r from-green-500 to-emerald-500",
    },
    {
      title: "Events Hosted",
      value: "24",
      change: "+15%",
      trend: "up",
      icon: Calendar,
      color: "text-purple-600",
      bgColor: "bg-gradient-to-r from-purple-500 to-pink-500",
    },
    {
      title: "Avg. Click Rate",
      value: "18.5%",
      change: "-2%",
      trend: "down",
      icon: MousePointer,
      color: "text-orange-600",
      bgColor: "bg-gradient-to-r from-orange-500 to-red-500",
    },
  ]

  const downloadAnalytics = async (format: "csv" | "excel" | "pdf") => {
    setIsDownloading(true)

    try {
      const response = await fetch("/api/download-analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          data: {
            emailData,
            eventData,
            subscriberGrowth,
            metrics,
          },
        }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `analytics-report-${new Date().toISOString().split("T")[0]}.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast({
          title: "Download Complete!",
          description: `Analytics report downloaded as ${format.toUpperCase()}`,
        })
      }
    } catch (error) {
      console.error("Error downloading analytics:", error)
      toast({
        title: "Download Failed",
        description: "Failed to download analytics report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Analytics Dashboard
          </h2>
          <p className="text-gray-600">Track your marketing performance and download comprehensive reports</p>
        </div>

        {/* Download Options */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => downloadAnalytics("csv")}
            disabled={isDownloading}
            className="border-green-300 text-green-700 hover:bg-green-50"
          >
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => downloadAnalytics("excel")}
            disabled={isDownloading}
            className="border-blue-300 text-blue-700 hover:bg-blue-50"
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button
            variant="outline"
            onClick={() => downloadAnalytics("pdf")}
            disabled={isDownloading}
            className="border-red-300 text-red-700 hover:bg-red-50"
          >
            <FileText className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <Card key={index} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-0">
              <div className={`${metric.bgColor} p-6 text-white`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm font-medium">{metric.title}</p>
                    <p className="text-3xl font-bold text-white">{metric.value}</p>
                    <div className="flex items-center mt-2">
                      {metric.trend === "up" ? (
                        <TrendingUp className="h-4 w-4 text-white/90 mr-1" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-white/90 mr-1" />
                      )}
                      <span className="text-white/90 text-sm font-medium">{metric.change}</span>
                    </div>
                  </div>
                  <metric.icon className="h-8 w-8 text-white/80" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50">
          <CardHeader>
            <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Email Campaign Performance
            </CardTitle>
            <CardDescription>Monthly email metrics overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                sent: { label: "Sent", color: "#8884d8" },
                opened: { label: "Opened", color: "#82ca9d" },
                clicked: { label: "Clicked", color: "#ffc658" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emailData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="sent" fill="#8884d8" />
                  <Bar dataKey="opened" fill="#82ca9d" />
                  <Bar dataKey="clicked" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-purple-50">
          <CardHeader>
            <CardTitle className="text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Event Distribution
            </CardTitle>
            <CardDescription>Types of events hosted</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                webinars: { label: "Webinars", color: "#8884d8" },
                workshops: { label: "Workshops", color: "#82ca9d" },
                conferences: { label: "Conferences", color: "#ffc658" },
                meetups: { label: "Meetups", color: "#ff7300" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eventData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {eventData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-0 shadow-lg bg-gradient-to-br from-white to-green-50">
          <CardHeader>
            <CardTitle className="text-xl bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Subscriber Growth
            </CardTitle>
            <CardDescription>Monthly subscriber acquisition trend</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                subscribers: { label: "Subscribers", color: "#8884d8" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={subscriberGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="subscribers" stroke="#8884d8" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Export Summary */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50">
        <CardHeader>
          <CardTitle className="text-xl bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
            Export Options
          </CardTitle>
          <CardDescription>Download your analytics data in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 border-2 border-green-200 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-md transition-all">
              <h4 className="font-medium mb-2 text-green-800">CSV Export</h4>
              <p className="text-sm text-green-700 mb-3">Raw data for spreadsheet analysis</p>
              <Button
                variant="outline"
                onClick={() => downloadAnalytics("csv")}
                className="w-full border-green-300 text-green-700 hover:bg-green-100"
                disabled={isDownloading}
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? "Downloading..." : "Download CSV"}
              </Button>
            </div>
            <div className="p-6 border-2 border-blue-200 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 hover:shadow-md transition-all">
              <h4 className="font-medium mb-2 text-blue-800">Excel Export</h4>
              <p className="text-sm text-blue-700 mb-3">Formatted spreadsheet with charts</p>
              <Button
                variant="outline"
                onClick={() => downloadAnalytics("excel")}
                className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
                disabled={isDownloading}
              >
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                {isDownloading ? "Downloading..." : "Download Excel"}
              </Button>
            </div>
            <div className="p-6 border-2 border-red-200 rounded-lg bg-gradient-to-br from-red-50 to-pink-50 hover:shadow-md transition-all">
              <h4 className="font-medium mb-2 text-red-800">PDF Report</h4>
              <p className="text-sm text-red-700 mb-3">Professional report with visualizations</p>
              <Button
                variant="outline"
                onClick={() => downloadAnalytics("pdf")}
                className="w-full border-red-300 text-red-700 hover:bg-red-100"
                disabled={isDownloading}
              >
                <FileText className="h-4 w-4 mr-2" />
                {isDownloading ? "Downloading..." : "Download PDF"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
