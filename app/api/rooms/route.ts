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

    // Return empty result instead of error to prevent build failure
    return NextResponse.json({
      rooms: [],
      total: 0,
      page: 1,
      totalPages: 0,
      error: "Database connection failed. Please check your configuration.",
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("POST request received")

    const body = await request.json()
    console.log("Request body:", body)

    // Validate required fields
    if (!body.roomNumber || !body.ownerName || !body.phone || !body.address) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const newRoom = await RoomService.createRoom(body)
    console.log("Room created successfully:", newRoom)

    return NextResponse.json(newRoom, { status: 201 })
  } catch (error: any) {
    console.error("Error creating room:", error)

    if (error.message?.includes("Database connection failed")) {
      return NextResponse.json(
        { error: "Database connection failed. Please check your MongoDB configuration." },
        { status: 503 },
      )
    }

    return NextResponse.json(
      { error: error.message || "Failed to create room" },
      { status: error.message === "Room number already exists" ? 400 : 500 },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log("PUT request received")

    const body = await request.json()
    console.log("Update request body:", body)

    const { _id, id, ...updateData } = body

    const roomId = _id || id
    if (!roomId) {
      return NextResponse.json({ error: "Room ID is required" }, { status: 400 })
    }

    const updatedRoom = await RoomService.updateRoom(roomId, updateData)
    console.log("Room updated successfully:", updatedRoom)

    return NextResponse.json(updatedRoom)
  } catch (error: any) {
    console.error("Error updating room:", error)

    if (error.message?.includes("Database connection failed")) {
      return NextResponse.json(
        { error: "Database connection failed. Please check your MongoDB configuration." },
        { status: 503 },
      )
    }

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

    if (error.message?.includes("Database connection failed")) {
      return NextResponse.json(
        { error: "Database connection failed. Please check your MongoDB configuration." },
        { status: 503 },
      )
    }

    return NextResponse.json(
      { error: error.message || "Failed to delete room" },
      { status: error.message === "Room not found" ? 404 : 500 },
    )
  }
}
