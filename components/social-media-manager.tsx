"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Wand2,
  Plus,
  Share2,
  Copy,
  Edit,
  Trash2,
  Calendar,
  TrendingUp,
  Heart,
  MessageCircle,
  Repeat2,
  Eye,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"

interface SocialMediaManagerProps {
  userType: "user" | "admin"
}

export default function SocialMediaManager({ userType }: SocialMediaManagerProps) {
  const [posts, setPosts] = useState([
    {
      id: 1,
      content:
        "🚀 Exciting news! Our latest product feature is now live. Experience the future of productivity with our AI-powered tools. #Innovation #ProductLaunch #AI",
      platform: "twitter",
      status: "published",
      scheduledDate: "2024-01-15",
      engagement: { likes: 245, shares: 67, comments: 23, views: 1250 },
      image: "/placeholder.svg?height=200&width=400&text=Product+Launch",
    },
    {
      id: 2,
      content:
        "Join us for an exclusive webinar on digital marketing trends! 📈 Learn from industry experts and discover strategies that drive results. Register now! Link in bio.",
      platform: "linkedin",
      status: "scheduled",
      scheduledDate: "2024-01-20",
      engagement: { likes: 0, shares: 0, comments: 0, views: 0 },
      image: "/placeholder.svg?height=200&width=400&text=Webinar+Announcement",
    },
    {
      id: 3,
      content:
        "Behind the scenes at our marketing workshop! 🎯 Amazing energy and incredible insights shared by our team. Thank you to all participants! #Marketing #Workshop #Team",
      platform: "instagram",
      status: "draft",
      scheduledDate: "",
      engagement: { likes: 0, shares: 0, comments: 0, views: 0 },
      image: "/placeholder.svg?height=200&width=400&text=Workshop+Behind+Scenes",
    },
  ])

  const [newPost, setNewPost] = useState({
    topic: "",
    platform: "twitter",
    tone: "professional",
    includeHashtags: true,
    includeEmojis: true,
    content: "",
    image: "", // Added image field
    scheduledDate: "",
    scheduledTime: "",
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedPost, setSelectedPost] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)

  const generateSocialPost = async () => {
    if (!newPost.topic) {
      toast({
        title: "Missing Information",
        description: "Please enter a topic for your social media post",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    setNewPost((prev) => ({ ...prev, content: "", image: "" })) // Clear previous content and image when generating new

    try {
      const response = await fetch("/api/generate-social-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: newPost.topic,
          platform: newPost.platform,
          tone: newPost.tone,
          includeHashtags: newPost.includeHashtags,
          includeEmojis: newPost.includeEmojis,
        }),
      })

      const data = await response.json()
      console.log("API response for social post generation:", data) // Log the response

      if (data.success) {
        setNewPost({
          ...newPost,
          content: data.content,
          image: data.imageUrl, // Set the generated image URL
        })
        toast({
          title: "Post Generated!",
          description: "AI has created your social media post and suggested an image. Review and customize as needed.",
        })
      } else {
        throw new Error(data.error || "Failed to generate post")
      }
    } catch (error) {
      console.error("Error generating post:", error)
      toast({
        title: "Generation Failed",
        description: "Failed to generate post. Please try again.",
        variant: "destructive",
      })
      setNewPost((prev) => ({ ...prev, content: "Error: Could not generate content. Please try again." })) // Show error in textarea
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCreatePost = () => {
    const post = {
      id: posts.length + 1,
      content: newPost.content,
      platform: newPost.platform,
      status: newPost.scheduledDate ? "scheduled" : "draft",
      scheduledDate: newPost.scheduledDate,
      engagement: { likes: 0, shares: 0, comments: 0, views: 0 },
      image: newPost.image || "/placeholder.svg?height=200&width=400&text=Generated+Post", // Use generated image or fallback
    }

    setPosts([...posts, post])
    setNewPost({
      topic: "",
      platform: "twitter",
      tone: "professional",
      includeHashtags: true,
      includeEmojis: true,
      content: "",
      image: "", // Reset image field
      scheduledDate: "",
      scheduledTime: "",
    })

    toast({
      title: "Post Created!",
      description: "Your social media post has been created successfully.",
    })
  }

  const publishPost = async (postId: number) => {
    const post = posts.find((p) => p.id === postId)
    if (!post) return

    try {
      const response = await fetch("/api/publish-social-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          content: post.content,
          platform: post.platform,
        }),
      })

      if (response.ok) {
        setPosts(
          posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  status: "published",
                  engagement: { ...p.engagement, views: Math.floor(Math.random() * 1000) + 100 },
                }
              : p,
          ),
        )

        toast({
          title: "Post Published!",
          description: `Your post has been published to ${post.platform}`,
        })
      } else {
        throw new Error("Failed to publish post on server.")
      }
    } catch (error) {
      console.error("Error publishing post:", error)
      toast({
        title: "Publish Failed",
        description: "Failed to publish post. Please try again.",
        variant: "destructive",
      })
    }
  }

  const copyPostContent = (content: string) => {
    navigator.clipboard.writeText(content)
    toast({
      title: "Copied!",
      description: "Post content copied to clipboard",
    })
  }

  const deletePost = (postId: number) => {
    setPosts(posts.filter((p) => p.id !== postId))
    toast({
      title: "Post Deleted",
      description: "Post has been removed successfully",
    })
  }

  const getPlatformColor = (platform: string) => {
    const colors = {
      twitter: "bg-blue-500",
      facebook: "bg-blue-600",
      instagram: "bg-gradient-to-r from-purple-500 to-pink-500",
      linkedin: "bg-blue-700",
      tiktok: "bg-black",
    }
    return colors[platform as keyof typeof colors] || "bg-gray-500"
  }

  const getStatusColor = (status: string) => {
    const colors = {
      published: "bg-green-100 text-green-800 border-green-200",
      scheduled: "bg-yellow-100 text-yellow-800 border-yellow-200",
      draft: "bg-gray-100 text-gray-800 border-gray-200",
    }
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Social Media Manager
          </h2>
          <p className="text-gray-600">Create AI-powered social media posts and manage your content</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
              <Plus className="h-4 w-4 mr-2" />
              Create Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Create AI Social Media Post
              </DialogTitle>
              <DialogDescription>Let AI generate engaging social media content for your brand</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="topic">Post Topic/Theme</Label>
                  <Input
                    id="topic"
                    placeholder="e.g., Product launch, Event announcement, Tips"
                    value={newPost.topic}
                    onChange={(e) => setNewPost({ ...newPost, topic: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select
                    value={newPost.platform}
                    onValueChange={(value) => setNewPost({ ...newPost, platform: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="twitter">Twitter</SelectItem>
                      <SelectItem value="facebook">Facebook</SelectItem>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tone">Tone</Label>
                  <Select value={newPost.tone} onValueChange={(value) => setNewPost({ ...newPost, tone: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="funny">Funny</SelectItem>
                      <SelectItem value="inspiring">Inspiring</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Include Hashtags</Label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newPost.includeHashtags}
                      onChange={(e) => setNewPost({ ...newPost, includeHashtags: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm">Add relevant hashtags</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Include Emojis</Label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newPost.includeEmojis}
                      onChange={(e) => setNewPost({ ...newPost, includeEmojis: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm">Add emojis</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={generateSocialPost}
                disabled={!newPost.topic || isGenerating}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                <Wand2 className="h-4 w-4 mr-2" />
                {isGenerating ? "Generating..." : "Generate Post with AI"}
              </Button>

              {isGenerating && (
                <div className="space-y-2">
                  <Progress value={66} className="w-full" />
                  <p className="text-sm text-center text-gray-600">AI is crafting your perfect social media post...</p>
                </div>
              )}

              {/* Always render the Textarea for content, disable when generating */}
              <div className="space-y-2">
                <Label htmlFor="content">Generated Content (Editable)</Label>
                <Textarea
                  id="content"
                  rows={6}
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  className="border-2 border-purple-200 focus:border-purple-400"
                  disabled={isGenerating} // Disable while generating
                  placeholder={isGenerating ? "Generating content..." : "Generated content will appear here..."}
                />
              </div>

              {/* Image Preview */}
              {newPost.image && (
                <div className="space-y-2">
                  <Label>Suggested Image Preview</Label>
                  <div className="rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={newPost.image || "/placeholder.svg"}
                      alt="Suggested post visual"
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    This is an AI-generated placeholder image. You can replace it later.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduled-date">Schedule Date (Optional)</Label>
                  <Input
                    id="scheduled-date"
                    type="date"
                    value={newPost.scheduledDate}
                    onChange={(e) => setNewPost({ ...newPost, scheduledDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scheduled-time">Schedule Time (Optional)</Label>
                  <Input
                    id="scheduled-time"
                    type="time"
                    value={newPost.scheduledTime}
                    onChange={(e) => setNewPost({ ...newPost, scheduledTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline">Save as Draft</Button>
                <Button
                  onClick={handleCreatePost}
                  disabled={!newPost.content || isGenerating} // Disable if no content or still generating
                  className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                >
                  Create Post
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Posts Grid */}
      <div className="grid gap-6">
        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className={`${getPlatformColor(post.platform)} text-white`}>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Share2 className="h-5 w-5" />
                    {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)} Post
                  </CardTitle>
                  <CardDescription className="text-white/80">
                    {post.scheduledDate && `Scheduled for ${post.scheduledDate}`}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`${getStatusColor(post.status)} border`}>{post.status}</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyPostContent(post.content)}
                    className="text-white hover:bg-white/20"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20"
                    onClick={() => {
                      setSelectedPost(post)
                      setIsEditing(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  {userType === "admin" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePost(post.id)}
                      className="text-white hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {/* Post Content */}
                <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-purple-400">
                  <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Post Image Preview */}
                {post.image && (
                  <div className="rounded-lg overflow-hidden">
                    <img
                      src={post.image || "/placeholder.svg"}
                      alt="Post preview"
                      className="w-full h-48 object-cover"
                    />
                  </div>
                )}

                {/* Engagement Metrics */}
                <div className="grid grid-cols-4 gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-red-500 mb-1">
                      <Heart className="h-4 w-4" />
                      <span className="font-bold">{post.engagement.likes}</span>
                    </div>
                    <p className="text-xs text-gray-600">Likes</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                      <Repeat2 className="h-4 w-4" />
                      <span className="font-bold">{post.engagement.shares}</span>
                    </div>
                    <p className="text-xs text-gray-600">Shares</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
                      <MessageCircle className="h-4 w-4" />
                      <span className="font-bold">{post.engagement.comments}</span>
                    </div>
                    <p className="text-xs text-gray-600">Comments</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-purple-500 mb-1">
                      <Eye className="h-4 w-4" />
                      <span className="font-bold">{post.engagement.views}</span>
                    </div>
                    <p className="text-xs text-gray-600">Views</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {post.status === "draft" && (
                    <Button
                      onClick={() => publishPost(post.id)}
                      className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600"
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Publish Now
                    </Button>
                  )}
                  {post.status === "scheduled" && (
                    <Button
                      variant="outline"
                      className="flex-1 border-yellow-300 text-yellow-700 hover:bg-yellow-50 bg-transparent"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Scheduled
                    </Button>
                  )}
                  {post.status === "published" && (
                    <Button
                      variant="outline"
                      className="flex-1 border-green-300 text-green-700 hover:bg-green-50 bg-transparent"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      View Analytics
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Post Dialog */}
      {selectedPost && (
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Post</DialogTitle>
              <DialogDescription>Make changes to your social media post</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                rows={6}
                value={selectedPost.content}
                onChange={(e) => setSelectedPost({ ...selectedPost, content: e.target.value })}
                className="border-2 border-purple-200 focus:border-purple-400"
              />
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setPosts(posts.map((p) => (p.id === selectedPost.id ? selectedPost : p)))
                    setIsEditing(false)
                    toast({ title: "Post Updated", description: "Your changes have been saved." })
                  }}
                  className="bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
