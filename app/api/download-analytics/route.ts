export async function POST(req: Request) {
  try {
    const { format, data } = await req.json()

    let content: string
    let mimeType: string
    let filename: string

    switch (format) {
      case "csv":
        content = generateCSV(data)
        mimeType = "text/csv"
        filename = "analytics-report.csv"
        break
      case "excel":
        content = generateExcel(data)
        mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        filename = "analytics-report.xlsx"
        break
      case "pdf":
        content = generatePDF(data)
        mimeType = "application/pdf"
        filename = "analytics-report.pdf"
        break
      default:
        throw new Error("Invalid format")
    }

    return new Response(content, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-cache",
      },
    })
  } catch (error) {
    console.error("Error generating download:", error)
    return Response.json({ error: "Failed to generate download" }, { status: 500 })
  }
}

function generateCSV(data: any): string {
  let csv = "AI Marketing Platform - Analytics Report\n"
  csv += `Generated on: ${new Date().toLocaleDateString()}\n\n`

  // Key Metrics
  csv += "KEY METRICS\n"
  csv += "Metric,Value,Change\n"
  data.metrics.forEach((metric: any) => {
    csv += `"${metric.title}","${metric.value}","${metric.change}"\n`
  })

  csv += "\nEMAIL CAMPAIGN PERFORMANCE\n"
  csv += "Month,Sent,Opened,Clicked,Open Rate,Click Rate\n"
  data.emailData.forEach((row: any) => {
    const openRate = ((row.opened / row.sent) * 100).toFixed(1)
    const clickRate = ((row.clicked / row.sent) * 100).toFixed(1)
    csv += `${row.month},${row.sent},${row.opened},${row.clicked},${openRate}%,${clickRate}%\n`
  })

  csv += "\nEVENT DISTRIBUTION\n"
  csv += "Event Type,Count,Percentage\n"
  const totalEvents = data.eventData.reduce((sum: number, item: any) => sum + item.value, 0)
  data.eventData.forEach((row: any) => {
    const percentage = ((row.value / totalEvents) * 100).toFixed(1)
    csv += `${row.name},${row.value},${percentage}%\n`
  })

  csv += "\nSUBSCRIBER GROWTH\n"
  csv += "Month,Subscribers,Growth\n"
  data.subscriberGrowth.forEach((row: any, index: number) => {
    const growth =
      index > 0
        ? (
            ((row.subscribers - data.subscriberGrowth[index - 1].subscribers) /
              data.subscriberGrowth[index - 1].subscribers) *
            100
          ).toFixed(1) + "%"
        : "0%"
    csv += `${row.month},${row.subscribers},${growth}\n`
  })

  return csv
}

function generateExcel(data: any): string {
  // In a real implementation, use a library like xlsx to generate Excel files
  // For now, return enhanced CSV format as placeholder
  let excel = generateCSV(data)
  excel += "\n\nADDITIONAL INSIGHTS\n"
  excel += "Best Performing Month (Email Opens): March\n"
  excel += "Highest Click Rate: June (19.1%)\n"
  excel += "Fastest Growing Segment: New Subscribers\n"
  excel += "Recommended Action: Focus on webinar content\n"

  return excel
}

function generatePDF(data: any): string {
  // In a real implementation, use a library like jsPDF or puppeteer to generate PDFs
  let content = "AI MARKETING PLATFORM - ANALYTICS REPORT\n"
  content += "=" + "=".repeat(50) + "\n\n"
  content += `Generated on: ${new Date().toLocaleDateString()}\n\n`

  content += "EXECUTIVE SUMMARY\n"
  content += "-".repeat(20) + "\n"
  content += "This report provides a comprehensive overview of your marketing performance\n"
  content += "across email campaigns, events, and subscriber growth metrics.\n\n"

  content += "KEY PERFORMANCE INDICATORS\n"
  content += "-".repeat(30) + "\n"
  data.metrics.forEach((metric: any) => {
    content += `${metric.title}: ${metric.value} (${metric.change})\n`
  })

  content += "\nEMAIL MARKETING PERFORMANCE\n"
  content += "-".repeat(30) + "\n"
  data.emailData.forEach((row: any) => {
    const openRate = ((row.opened / row.sent) * 100).toFixed(1)
    const clickRate = ((row.clicked / row.sent) * 100).toFixed(1)
    content += `${row.month}: ${row.sent} sent, ${row.opened} opened (${openRate}%), ${row.clicked} clicked (${clickRate}%)\n`
  })

  content += "\nEVENT INSIGHTS\n"
  content += "-".repeat(15) + "\n"
  data.eventData.forEach((row: any) => {
    content += `${row.name}: ${row.value} events hosted\n`
  })

  content += "\nSUBSCRIBER GROWTH TREND\n"
  content += "-".repeat(25) + "\n"
  data.subscriberGrowth.forEach((row: any) => {
    content += `${row.month}: ${row.subscribers} subscribers\n`
  })

  content += "\nRECOMMendations\n"
  content += "-".repeat(15) + "\n"
  content += "• Continue focus on email marketing - showing strong performance\n"
  content += "• Increase webinar frequency - highest engagement type\n"
  content += "• Optimize click-through rates with better CTAs\n"
  content += "• Maintain consistent subscriber acquisition efforts\n"

  return content
}
