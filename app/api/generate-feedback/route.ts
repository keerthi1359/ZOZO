import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(req: Request) {
  try {
    const { eventName, eventType, eventDate } = await req.json()

    // Generate unique form ID
    const formId = `form_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const formUrl = `https://feedback.yourcompany.com/${formId}`

    let questions

    try {
      // Use updated Groq model
      const { text } = await generateText({
        model: groq("llama3-8b-8192"),
        prompt: `Generate a feedback form for the following event:
        
        Event Name: ${eventName}
        Event Type: ${eventType}
        Event Date: ${eventDate}
        
        Create 5-7 relevant questions that would help gather valuable feedback.
        Include a mix of rating questions (1-5 scale) and open-ended questions.
        
        Format as JSON with a "questions" array containing objects with "question", "type" (rating/text), and "required" fields.`,
      })

      // Parse AI response
      const parsed = JSON.parse(text)
      questions = parsed.questions
    } catch (aiError) {
      console.log("AI feedback generation failed, using fallback:", aiError)
      // Fallback questions based on event type
      questions = generateFallbackQuestions(eventType, eventName)
    }

    // In a real implementation, save the form to database
    console.log("Generated feedback form:", { formId, questions })

    return Response.json({
      formId,
      formUrl,
      questions,
      success: true,
    })
  } catch (error) {
    console.error("Error generating feedback form:", error)
    return Response.json({ error: "Failed to generate feedback form" }, { status: 500 })
  }
}

function generateFallbackQuestions(eventType: string, eventName: string) {
  const baseQuestions = [
    { question: `How would you rate your overall experience with ${eventName}?`, type: "rating", required: true },
    { question: "What did you like most about this event?", type: "text", required: false },
    { question: "How would you rate the content quality?", type: "rating", required: true },
    { question: "Would you recommend this event to others?", type: "rating", required: true },
    { question: "What could we improve for future events?", type: "text", required: false },
  ]

  const typeSpecificQuestions = {
    webinar: [
      { question: "How was the audio and video quality?", type: "rating", required: true },
      { question: "Was the presentation easy to follow?", type: "rating", required: true },
    ],
    workshop: [
      { question: "How would you rate the hands-on activities?", type: "rating", required: true },
      { question: "Did you feel you learned practical skills?", type: "rating", required: true },
    ],
    conference: [
      { question: "How would you rate the networking opportunities?", type: "rating", required: true },
      { question: "Which session was most valuable to you?", type: "text", required: false },
    ],
    meetup: [
      { question: "How was the venue and atmosphere?", type: "rating", required: true },
      { question: "Did you make valuable connections?", type: "rating", required: true },
    ],
    seminar: [
      { question: "How relevant was the content to your needs?", type: "rating", required: true },
      { question: "Was the speaker knowledgeable and engaging?", type: "rating", required: true },
    ],
  }

  const specificQuestions = typeSpecificQuestions[eventType as keyof typeof typeSpecificQuestions] || []

  return [...baseQuestions, ...specificQuestions]
}
