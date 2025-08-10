import { type NextRequest, NextResponse } from "next/server"
import { RoomService } from "@/services/roomService"

export async function POST(request: NextRequest) {
  try {
    const result = await RoomService.seedInitialData()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error seeding data:", error)
    return NextResponse.json({ error: "Failed to seed data" }, { status: 500 })
  }
}
