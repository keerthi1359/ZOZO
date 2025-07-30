import { groq } from "@ai-sdk/groq"
import { streamText } from "ai"

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    const result = streamText({
      model: groq("llama3-8b-8192"),
      system: `You are an AI marketing assistant for a comprehensive marketing platform. You help users with:

1. Email Marketing: Campaign strategies, subject lines, content optimization, segmentation
2. Event Management: Planning events, registration strategies, reminder scheduling
3. Analytics: Interpreting marketing metrics, performance insights, ROI analysis
4. Data Management: Best practices for email list management, data organization
5. Feedback Systems: Creating effective surveys, analyzing feedback data
6. Platform Navigation: Helping users find features and understand functionality

Keep responses helpful, concise, and focused on marketing best practices. Provide actionable advice and specific recommendations when possible.`,
      messages,
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error("Chat error:", error)

    // Return a fallback response if AI fails
    return new Response(
      JSON.stringify({
        role: "assistant",
        content:
          "I'm sorry, I'm having trouble connecting right now. However, I can still help you navigate the platform! Try using the different tabs to access email campaigns, event management, analytics, and data upload features. If you need specific help, please try again in a moment.",
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
