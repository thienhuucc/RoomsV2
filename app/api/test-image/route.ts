import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    // Test if image is accessible
    const response = await fetch(url, { method: "HEAD" })

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      headers: {
        "content-type": response.headers.get("content-type"),
        "content-length": response.headers.get("content-length"),
      },
      url: url,
      message: response.ok ? "Image is accessible" : "Image is not accessible",
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
      message: "Failed to test image URL",
    })
  }
}
