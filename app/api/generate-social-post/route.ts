import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(req: Request) {
  try {
    const { topic, platform, tone, includeHashtags, includeEmojis } = await req.json()

    let generatedContent: string
    let generatedImageUrl: string

    try {
      const { text } = await generateText({
        model: groq("llama3-8b-8192"),
        prompt: `Create a ${tone} social media post for ${platform} about: ${topic}

Platform-specific requirements:
- Twitter: Max 280 characters, engaging and concise
- Facebook: 1-2 paragraphs, conversational and engaging
- Instagram: Visual-focused, story-telling approach
- LinkedIn: Professional, value-driven content
- TikTok: Trendy, fun, and engaging

Tone: ${tone}
Include hashtags: ${includeHashtags ? "Yes" : "No"}
Include emojis: ${includeEmojis ? "Yes" : "No"}

Make it engaging, authentic, and optimized for the platform. Focus on creating content that drives engagement and provides value to the audience.`,
      })

      generatedContent = text.trim()
      console.log("AI generated content (success):", generatedContent) // Log AI success

      // Generate a placeholder image URL based on the topic
      const imageQuery = encodeURIComponent(topic.replace(/\s/g, "+"))
      generatedImageUrl = `/placeholder.svg?height=200&width=400&query=${imageQuery}`
      console.log("Generated image URL:", generatedImageUrl)
    } catch (aiError) {
      console.error("AI generation failed for social post:", aiError) // Log AI error
      generatedContent = generateFallbackPost(topic, platform, tone, includeHashtags, includeEmojis)
      generatedImageUrl = `/placeholder.svg?height=200&width=400&query=marketing+post+fallback` // Fallback image
      console.log("Using fallback content and image:", generatedContent, generatedImageUrl) // Log fallback usage
    }

    return Response.json({
      success: true,
      content: generatedContent,
      imageUrl: generatedImageUrl, // Return the generated image URL
    })
  } catch (error) {
    console.error("Error generating social post in route handler:", error) // Log route handler error
    return Response.json({ error: "Failed to generate social post" }, { status: 500 })
  }
}

function generateFallbackPost(
  topic: string,
  platform: string,
  tone: string,
  includeHashtags: boolean,
  includeEmojis: boolean,
): string {
  const emojis = includeEmojis
    ? {
        twitter: "🚀 ✨ 💡",
        facebook: "👋 🎉 💪",
        instagram: "📸 ✨ 🌟",
        linkedin: "💼 📈 🎯",
        tiktok: "🔥 💯 ⚡",
      }
    : { twitter: "", facebook: "", instagram: "", linkedin: "", tiktok: "" }

  const hashtags = includeHashtags
    ? {
        twitter: "#Innovation #Growth #Success",
        facebook: "#Business #Community #Growth",
        instagram: "#Inspiration #Lifestyle #Success",
        linkedin: "#Professional #Business #Leadership",
        tiktok: "#Trending #Viral #Success",
      }
    : { twitter: "", facebook: "", instagram: "", linkedin: "", tiktok: "" }

  const templates = {
    twitter: `${emojis.twitter} Exciting news about ${topic}! This is a game-changer for our community. What are your thoughts? ${hashtags.twitter}`,
    facebook: `${emojis.facebook} We're thrilled to share something special about ${topic}! 

This represents our commitment to bringing you the best experience possible. We can't wait to hear what you think and see how this impacts your journey with us.

${hashtags.facebook}`,
    instagram: `${emojis.instagram} Behind the scenes of ${topic} ✨

Every great story starts with a vision, and we're excited to share this chapter with you. Swipe to see the journey unfold!

${hashtags.instagram}`,
    linkedin: `${emojis.linkedin} Insights on ${topic}

In today's rapidly evolving landscape, it's crucial to stay ahead of the curve. Here's what we've learned and how it can benefit your professional growth.

Key takeaways:
• Innovation drives success
• Community matters
• Continuous learning is essential

${hashtags.linkedin}`,
    tiktok: `${emojis.tiktok} POV: You discover ${topic} and everything changes! 

This is your sign to level up! Drop a 🔥 if you're ready for this journey!

${hashtags.tiktok}`,
  }

  return templates[platform as keyof typeof templates] || templates.twitter
}
