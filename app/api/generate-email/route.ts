import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"

export async function POST(req: Request) {
  try {
    const { title, template } = await req.json()

    let generatedContent
    const titleVar = title || "Newsletter"
    const templateVar = template || "newsletter"

    try {
      // Use updated Groq model
      const { text } = await generateText({
        model: groq("llama3-8b-8192"),
        prompt: `Generate an email campaign with the following details:
        
        Title: ${titleVar}
        Template Type: ${templateVar}
        
        Please provide:
        1. A compelling subject line
        2. Professional email content (300-500 words)
        
        The email should be engaging, professional, and appropriate for the template type.
        Format the response as JSON with "subject" and "content" fields.`,
      })

      // Parse the AI response to extract subject and content
      try {
        const parsed = JSON.parse(text)
        generatedContent = parsed
      } catch {
        // Fallback if AI doesn't return valid JSON
        const lines = text.split("\n")
        const subject =
          lines
            .find((line) => line.includes("Subject:"))
            ?.replace("Subject:", "")
            .trim() || `${titleVar} - Important Update`
        const content = text.replace(/Subject:.*\n?/, "").trim()

        generatedContent = { subject, content }
      }
    } catch (aiError) {
      console.log("AI generation failed, using fallback:", aiError)
      // Use fallback content generation if AI fails
      generatedContent = generateFallbackEmail(titleVar, templateVar)
    }

    return Response.json(generatedContent)
  } catch (error) {
    console.error("Error generating email:", error)

    // Final fallback content generation
    const fallbackContent = generateFallbackEmail("Newsletter", "newsletter")
    return Response.json(fallbackContent)
  }
}

function generateFallbackEmail(title: string, template: string) {
  const templates = {
    newsletter: {
      subject: `${title} - Your Monthly Update`,
      content: `Dear Valued Subscriber,

We're excited to share our latest ${title} with you! This month has been filled with exciting developments and we can't wait to tell you all about them.

Here's what's new:
• Latest product updates and features
• Industry insights and trends
• Upcoming events and opportunities
• Community highlights and success stories

We appreciate your continued support and engagement with our community. Your feedback and participation make everything we do possible.

Stay tuned for more exciting updates coming your way!

Best regards,
The Marketing Team

P.S. Don't forget to follow us on social media for daily updates and behind-the-scenes content.`,
    },
    promotion: {
      subject: `Special Offer: ${title}`,
      content: `Hello!

We have an exclusive offer just for you! Our ${title} promotion is now live and we don't want you to miss out.

🎉 What's included:
• Special pricing on selected items
• Limited-time bonuses
• Exclusive access to new features
• Priority customer support

This offer is available for a limited time only, so make sure to take advantage of it while you can.

Ready to get started? Click the link below to learn more and claim your special offer.

[Get Your Special Offer Now]

Questions? Our team is here to help. Simply reply to this email or contact our support team.

Best regards,
The Sales Team`,
    },
    event: {
      subject: `You're Invited: ${title}`,
      content: `Dear Friend,

You're cordially invited to join us for ${title}! We're hosting this special event and would love to have you there.

📅 Event Details:
• What: ${title}
• When: [Date and Time]
• Where: [Location/Online]
• Who: Industry experts and like-minded professionals

What to expect:
• Engaging presentations and discussions
• Networking opportunities
• Q&A sessions with experts
• Refreshments and giveaways

This is a fantastic opportunity to learn, network, and grow. Spaces are limited, so please register early to secure your spot.

[Register Now]

We look forward to seeing you there!

Warm regards,
The Events Team`,
    },
    welcome: {
      subject: `Welcome to ${title}!`,
      content: `Welcome aboard!

We're thrilled to have you join our community for ${title}. You've just taken the first step on an exciting journey with us!

Here's what happens next:
1. Explore your dashboard and available features
2. Complete your profile setup
3. Join our community discussions
4. Access exclusive resources and content

Getting started tips:
• Check out our quick start guide
• Join our welcome webinar
• Connect with other community members
• Don't hesitate to reach out with questions

Our team is here to support you every step of the way. If you need any assistance, just reply to this email or visit our help center.

Once again, welcome to the family!

Best regards,
The Welcome Team`,
    },
    announcement: {
      subject: `Important Announcement: ${title}`,
      content: `Dear Community,

We have an important announcement to share with you regarding ${title}.

Key highlights:
• What's changing and why
• How this affects you
• Timeline for implementation
• Next steps and actions needed

We believe this ${title} will bring significant value to our community and enhance your experience with us.

Important dates to remember:
• [Date 1]: Initial rollout begins
• [Date 2]: Full implementation
• [Date 3]: Support and training available

We're committed to making this transition as smooth as possible. Our support team will be available to answer any questions you may have.

Thank you for your continued trust and support.

Best regards,
The Leadership Team`,
    },
  }

  return templates[template as keyof typeof templates] || templates.newsletter
}
