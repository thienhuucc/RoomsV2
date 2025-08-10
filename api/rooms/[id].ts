import { type NextRequest, NextResponse } from "next/server"
import { RoomService } from "@/services/roomService"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const room = await RoomService.getRoomById(params.id)
    return NextResponse.json(room)
  } catch (error: any) {
    console.error("Error fetching room:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch room" },
      { status: error.message === "Room not found" ? 404 : 500 },
    )
  }
}
