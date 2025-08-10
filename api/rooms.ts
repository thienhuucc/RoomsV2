import { type NextRequest, NextResponse } from "next/server"
import { RoomService } from "@/services/roomService"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filters = {
      search: searchParams.get("search") || "",
      priceRange: searchParams.get("priceRange") || "",
      status: searchParams.get("status") || "",
      area: searchParams.get("area") || "",
      page: Number.parseInt(searchParams.get("page") || "1"),
      limit: Number.parseInt(searchParams.get("limit") || "10"),
    }

    const result = await RoomService.getRooms(filters)
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching rooms:", error)
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const newRoom = await RoomService.createRoom(body)
    return NextResponse.json(newRoom, { status: 201 })
  } catch (error: any) {
    console.error("Error creating room:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create room" },
      { status: error.message === "Room number already exists" ? 400 : 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { _id, id, ...updateData } = body

    // Use _id if available, otherwise use id
    const roomId = _id || id
    if (!roomId) {
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 })
    }

    const updatedRoom = await RoomService.updateRoom(roomId, updateData)
    return NextResponse.json(updatedRoom)
  } catch (error: any) {
    console.error("Error updating room:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update room" },
      { status: error.message === "Room not found" ? 404 : 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 })
    }

    const result = await RoomService.deleteRoom(id)
    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Error deleting room:", error)
    return NextResponse.json(
      { error: error.message || "Failed to delete room" },
      { status: error.message === "Room not found" ? 404 : 500 },
    )
  }
}
