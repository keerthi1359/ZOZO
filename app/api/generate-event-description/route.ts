import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(req: Request) {
  try {
    const { eventName, eventType, eventDate, eventTime, eventLocation } = await req.json()

    let generatedDescription: string

    try {
      // Use Groq to generate event description
      const { text } = await generateText({
        model: groq("llama3-8b-8192"),
        prompt: `Generate a compelling and professional event description for:

Event Name: ${eventName}
Event Type: ${eventType}
Date: ${eventDate || "TBD"}
Time: ${eventTime || "TBD"}
Location: ${eventLocation || "TBD"}

The description should be:
- 2-3 paragraphs long (150-250 words)
- Engaging and professional
- Include what attendees will learn/gain
- Mention key benefits of attending
- Include a call-to-action
- Appropriate for the event type

Make it sound exciting and valuable for potential attendees.`,
      })

      generatedDescription = text.trim()
    } catch (aiError) {
      console.log("AI description generation failed, using fallback:", aiError)
      // Fallback description generation
      generatedDescription = generateFallbackDescription(eventName, eventType, eventLocation)
    }

    return Response.json({
      success: true,
      description: generatedDescription,
    })
  } catch (error) {
    console.error("Error generating event description:", error)
    return Response.json({ error: "Failed to generate event description" }, { status: 500 })
  }
}

function generateFallbackDescription(eventName: string, eventType: string, eventLocation: string): string {
  const descriptions = {
    webinar: `Join us for ${eventName}, an engaging online ${eventType} designed to provide valuable insights and practical knowledge. This interactive session will feature expert presentations, live demonstrations, and Q&A opportunities with industry leaders.

Attendees will gain actionable strategies, learn best practices, and connect with like-minded professionals from around the world. Whether you're looking to enhance your skills, stay updated with industry trends, or network with peers, this ${eventType} offers something valuable for everyone.

Don't miss this opportunity to learn, grow, and advance your career. Register now to secure your spot and receive exclusive resources and follow-up materials.`,

    workshop: `Experience hands-on learning at ${eventName}, an intensive ${eventType} designed to provide practical skills and real-world applications. This interactive session combines expert instruction with collaborative exercises and personalized feedback.

Participants will work through real scenarios, use professional tools, and leave with actionable strategies they can implement immediately. Our experienced facilitators will guide you through each step, ensuring you gain confidence and competence in the subject matter.

Limited seats available to ensure personalized attention and maximum learning outcomes. Register today to transform your knowledge into practical expertise.`,

    conference: `${eventName} brings together industry leaders, innovators, and professionals for a comprehensive ${eventType} experience. This multi-session event features keynote presentations, panel discussions, networking opportunities, and interactive workshops.

Attendees will explore cutting-edge trends, discover innovative solutions, and build valuable connections with peers and industry experts. The event offers multiple learning tracks, ensuring relevant content for professionals at all levels and from various backgrounds.

Join hundreds of professionals for this premier industry gathering. Early registration includes access to exclusive networking events, conference materials, and post-event resources.`,

    meetup: `Connect with fellow professionals at ${eventName}, a casual yet informative ${eventType} focused on community building and knowledge sharing. This relaxed gathering provides an excellent opportunity to network, learn, and collaborate with like-minded individuals.

The event features informal presentations, group discussions, and plenty of time for meaningful conversations. Whether you're new to the field or an experienced professional, you'll find valuable connections and insights in this welcoming environment.

Space is limited to maintain an intimate, engaging atmosphere. RSVP today to join our growing community of professionals and enthusiasts.`,

    seminar: `Expand your knowledge at ${eventName}, an educational ${eventType} led by subject matter experts. This focused session delivers in-depth content, practical insights, and actionable takeaways in a structured learning environment.

Participants will engage with comprehensive material, participate in discussions, and receive expert guidance on complex topics. The seminar format allows for detailed exploration of subjects while maintaining interactive elements and opportunities for questions.

Perfect for professionals seeking specialized knowledge and continuing education. Register now to advance your expertise and earn valuable learning credits.`,

    training: `Develop essential skills at ${eventName}, a comprehensive ${eventType} designed to enhance your professional capabilities. This structured program combines theoretical knowledge with practical application through exercises, simulations, and real-world scenarios.

Participants will receive expert instruction, personalized feedback, and comprehensive materials to support ongoing learning. The training is designed for immediate application, ensuring you can implement new skills and knowledge right away.

Investment in your professional development starts here. Limited enrollment ensures personalized attention and optimal learning outcomes.`,

    networking: `Build meaningful professional connections at ${eventName}, a dynamic ${eventType} bringing together diverse professionals from across the industry. This carefully curated gathering focuses on relationship building, knowledge sharing, and collaborative opportunities.

Attendees will participate in structured networking activities, informal conversations, and group discussions designed to foster genuine connections. The event creates an environment where professionals can share experiences, explore partnerships, and discover new opportunities.

Join us for an evening of meaningful connections and professional growth. Light refreshments provided to enhance the networking experience.`,

    "product-launch": `Be among the first to experience ${eventName}, an exclusive ${eventType} showcasing our latest innovations and breakthrough solutions. This special event provides insider access to new products, features, and capabilities before they're available to the general public.

Attendees will receive live demonstrations, detailed presentations, and hands-on experience with our newest offerings. Industry experts will be available to answer questions, provide insights, and discuss how these innovations can benefit your specific needs and challenges.

Limited attendance ensures personalized attention and exclusive access. Register now to be part of this groundbreaking announcement and secure early access benefits.`,
  }

  const defaultDescription = `Join us for ${eventName}, an exceptional ${eventType} designed to provide valuable insights and meaningful connections. This carefully planned event brings together professionals, experts, and enthusiasts for an engaging and educational experience.

Attendees will benefit from expert presentations, interactive discussions, and networking opportunities with like-minded individuals. Whether you're looking to expand your knowledge, build professional relationships, or stay current with industry trends, this event offers valuable takeaways for all participants.

${eventLocation ? `Taking place at ${eventLocation}, ` : ""}this event promises to be both informative and inspiring. Register today to secure your place and join our community of forward-thinking professionals.`

  return descriptions[eventType as keyof typeof descriptions] || defaultDescription
}
