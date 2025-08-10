import { connectToDatabase } from "@/lib/mongodb"
import type { Room, RoomCreateInput, RoomFilters } from "@/models/Room"
import { ObjectId } from "mongodb"

export class RoomService {
  private static async getCollection() {
    try {
      const { db } = await connectToDatabase()
      return db.collection<Room>("rooms")
    } catch (error) {
      console.error("Failed to get database collection:", error)
      throw new Error("Database connection failed. Please check your MongoDB configuration.")
    }
  }

  // Default images for rooms
  private static getDefaultImages(): string[] {
    return [
      "/placeholder.svg?height=400&width=600&text=Room+Interior",
      "/placeholder.svg?height=400&width=600&text=Room+Bathroom",
      "/placeholder.svg?height=400&width=600&text=Room+Kitchen",
    ]
  }

  static async getRooms(filters: RoomFilters) {
    try {
      const collection = await this.getCollection()
      const { search, priceRange, status, area, page = 1, limit = 10 } = filters

      const query: any = {}

      if (search) {
        query.$or = [
          { roomNumber: { $regex: search, $options: "i" } },
          { ownerName: { $regex: search, $options: "i" } },
        ]
      }

      if (priceRange) {
        const [min, max] = priceRange.split("-").map(Number)
        query.rentPrice = { $gte: min, $lte: max }
      }

      if (status) {
        query.status = status
      }

      if (area) {
        query.address = { $regex: area, $options: "i" }
      }

      const total = await collection.countDocuments(query)
      const skip = (page - 1) * limit
      const rooms = await collection.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray()

      const transformedRooms = rooms.map((room) => ({
        ...room,
        id: room._id?.toString(),
        images: room.images && room.images.length > 0 ? room.images : this.getDefaultImages(),
      }))

      return {
        rooms: transformedRooms,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      }
    } catch (error) {
      console.error("Error in getRooms:", error)
      // Return empty result instead of throwing
      return {
        rooms: [],
        total: 0,
        page: 1,
        totalPages: 0,
      }
    }
  }

  static async createRoom(roomData: RoomCreateInput) {
    try {
      const collection = await this.getCollection()

      const existingRoom = await collection.findOne({ roomNumber: roomData.roomNumber })
      if (existingRoom) {
        throw new Error("Room number already exists")
      }

      const newRoom: Room = {
        ...roomData,
        images: roomData.images && roomData.images.length > 0 ? roomData.images : this.getDefaultImages(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await collection.insertOne(newRoom)
      const createdRoom = await collection.findOne({ _id: result.insertedId })

      return {
        ...createdRoom,
        id: createdRoom?._id?.toString(),
      }
    } catch (error) {
      console.error("Error in createRoom:", error)
      throw error
    }
  }

  static async updateRoom(id: string, updateData: Partial<RoomCreateInput>) {
    try {
      const collection = await this.getCollection()

      const existingRoom = await collection.findOne({ _id: new ObjectId(id) })
      if (!existingRoom) {
        throw new Error("Room not found")
      }

      if (updateData.roomNumber && updateData.roomNumber !== existingRoom.roomNumber) {
        const roomWithSameNumber = await collection.findOne({
          roomNumber: updateData.roomNumber,
          _id: { $ne: new ObjectId(id) },
        })
        if (roomWithSameNumber) {
          throw new Error("Room number already exists")
        }
      }

      const updatedRoom = {
        ...updateData,
        images:
          updateData.images && updateData.images.length > 0
            ? updateData.images
            : existingRoom.images && existingRoom.images.length > 0
              ? existingRoom.images
              : this.getDefaultImages(),
        updatedAt: new Date(),
      }

      await collection.updateOne({ _id: new ObjectId(id) }, { $set: updatedRoom })

      const room = await collection.findOne({ _id: new ObjectId(id) })
      return {
        ...room,
        id: room?._id?.toString(),
      }
    } catch (error) {
      console.error("Error in updateRoom:", error)
      throw error
    }
  }

  static async deleteRoom(id: string) {
    try {
      const collection = await this.getCollection()
      const result = await collection.deleteOne({ _id: new ObjectId(id) })

      if (result.deletedCount === 0) {
        throw new Error("Room not found")
      }

      return { message: "Room deleted successfully" }
    } catch (error) {
      console.error("Error in deleteRoom:", error)
      throw error
    }
  }

  static async getRoomById(id: string) {
    try {
      const collection = await this.getCollection()
      const room = await collection.findOne({ _id: new ObjectId(id) })

      if (!room) {
        throw new Error("Room not found")
      }

      return {
        ...room,
        id: room._id?.toString(),
        images: room.images && room.images.length > 0 ? room.images : this.getDefaultImages(),
      }
    } catch (error) {
      console.error("Error in getRoomById:", error)
      throw error
    }
  }

  static async seedInitialData() {
    try {
      const collection = await this.getCollection()

      const count = await collection.countDocuments()
      if (count > 0) {
        return { message: "Data already exists" }
      }

      const initialRooms: RoomCreateInput[] = [
        {
          roomNumber: "P101",
          ownerName: "Nguyễn Văn A",
          phone: "0912345678",
          address: "123 Đường ABC, Gò Vấp, TP.HCM",
          availableDate: "2025-05-15",
          rentPrice: 3500000,
          commission: 500000,
          serviceFee: 200000,
          parkingFee: 100000,
          electricityRate: "3.500đ/kWh",
          waterRate: "20.000đ/người",
          garbageFee: "30.000đ/phòng",
          status: "available",
          images: [
            "/placeholder.svg?height=400&width=600&text=Room+P101+Main",
            "/placeholder.svg?height=400&width=600&text=Room+P101+Bathroom",
            "/placeholder.svg?height=400&width=600&text=Room+P101+Kitchen",
          ],
          isActive: true,
        },
        {
          roomNumber: "P102",
          ownerName: "Trần Thị B",
          phone: "0987654321",
          address: "456 Đường XYZ, Quận 12, TP.HCM",
          availableDate: null,
          rentPrice: 4200000,
          commission: 600000,
          serviceFee: 250000,
          parkingFee: 150000,
          electricityRate: "3.500đ/kWh",
          waterRate: "20.000đ/người",
          garbageFee: "30.000đ/phòng",
          status: "rented",
          images: [
            "/placeholder.svg?height=400&width=600&text=Room+P102+Living",
            "/placeholder.svg?height=400&width=600&text=Room+P102+Bedroom",
            "/placeholder.svg?height=400&width=600&text=Room+P102+Balcony",
          ],
          isActive: false,
        },
        {
          roomNumber: "P103",
          ownerName: "Lê Văn C",
          phone: "0901234567",
          address: "789 Đường DEF, Tân Bình, TP.HCM",
          availableDate: "2025-06-01",
          rentPrice: 2800000,
          commission: 400000,
          serviceFee: 150000,
          parkingFee: 80000,
          electricityRate: "3.500đ/kWh",
          waterRate: "20.000đ/người",
          garbageFee: "30.000đ/phòng",
          status: "available",
          images: [
            "/placeholder.svg?height=400&width=600&text=Room+P103+Interior",
            "/placeholder.svg?height=400&width=600&text=Room+P103+View",
          ],
          isActive: true,
        },
      ]

      const roomsWithTimestamps = initialRooms.map((room) => ({
        ...room,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))

      await collection.insertMany(roomsWithTimestamps)
      return { message: "Initial data seeded successfully" }
    } catch (error) {
      console.error("Error in seedInitialData:", error)
      throw error
    }
  }
}
