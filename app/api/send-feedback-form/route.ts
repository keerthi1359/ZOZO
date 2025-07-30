export async function POST(req: Request) {
  try {
    const { eventName, formUrl, qrCodeUrl, recipients } = await req.json()

    const emailContent = `
      <h2>Feedback Request for ${eventName}</h2>
      <p>Thank you for attending our event! We'd love to hear your feedback.</p>
      
      <p>Please take a few minutes to complete our feedback form:</p>
      <p><a href="${formUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Complete Feedback Form</a></p>
      
      <p>Or scan this QR code with your mobile device:</p>
      <img src="${qrCodeUrl}" alt="Feedback Form QR Code" style="width: 200px; height: 200px;" />
      
      <p>Your feedback helps us improve future events. Thank you!</p>
    `

    // Simulate sending feedback form emails
    console.log("Sending feedback form to:", recipients)
    console.log("Form URL:", formUrl)

    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return Response.json({
      success: true,
      message: `Feedback form sent to ${recipients.length} recipients`,
    })
  } catch (error) {
    console.error("Error sending feedback form:", error)
    return Response.json({ error: "Failed to send feedback form" }, { status: 500 })
  }
}
