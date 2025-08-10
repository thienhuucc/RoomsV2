import { type NextRequest, NextResponse } from "next/server"
import { checkDatabaseConnection } from "@/lib/mongodb"

export async function GET(request: NextRequest) {
  try {
    const dbConnected = await checkDatabaseConnection()

    const health = {
      status: "ok",
      timestamp: new Date().toISOString(),
      database: dbConnected ? "connected" : "disconnected",
      environment: process.env.NODE_ENV || "unknown",
      mongodb_uri_configured: !!process.env.MONGODB_URI,
      cloudinary_configured: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
    }

    return NextResponse.json(health, {
      status: dbConnected ? 200 : 503,
    })
  } catch (error) {
    console.error("Health check failed:", error)

    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
        database: "error",
        environment: process.env.NODE_ENV || "unknown",
        mongodb_uri_configured: !!process.env.MONGODB_URI,
        cloudinary_configured: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
      },
      { status: 503 },
    )
  }
}
