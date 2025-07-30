import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(req: Request) {
  try {
    const { eventName, eventDate, eventTime, eventLocation, recipients } = await req.json()

    let reminderContent: string

    try {
      // Use updated Groq model
      const { text } = await generateText({
        model: groq("llama3-8b-8192"),
        prompt: `Generate a professional event reminder email for:
        
        Event: ${eventName}
        Date: ${eventDate}
        Time: ${eventTime}
        Location: ${eventLocation}
        
        The email should be friendly, informative, and include:
        - Event details
        - What to expect
        - Any preparation needed
        - Contact information for questions
        
        Keep it concise but engaging (200-300 words).`,
      })
      reminderContent = text
    } catch (aiError) {
      console.log("AI reminder generation failed, using fallback:", aiError)
      // Fallback content if AI fails
      reminderContent = `Dear Attendee,

This is a friendly reminder about the upcoming ${eventName} event.

📅 Event Details:
• Event: ${eventName}
• Date: ${eventDate}
• Time: ${eventTime}
• Location: ${eventLocation}

We're looking forward to seeing you there! Please make sure to:
• Mark your calendar
• Prepare any materials mentioned in previous communications
• Arrive 10-15 minutes early for check-in
• Bring a valid ID if required

What to expect:
• Engaging content and presentations
• Networking opportunities
• Q&A sessions
• Light refreshments (if applicable)

If you have any questions or need to make changes to your registration, please don't hesitate to contact us.

We can't wait to see you at ${eventName}!

Best regards,
The Events Team

Contact: events@company.com | (555) 123-4567`
    }

    // Simulate sending reminder emails
    console.log("Sending reminder to:", recipients)
    console.log("Event:", eventName)
    console.log("Generated content:", reminderContent)

    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    return Response.json({
      success: true,
      message: `Reminder sent to ${recipients.length} recipients`,
      content: reminderContent,
    })
  } catch (error) {
    console.error("Error sending reminder:", error)
    return Response.json({ error: "Failed to send reminder" }, { status: 500 })
  }
}
