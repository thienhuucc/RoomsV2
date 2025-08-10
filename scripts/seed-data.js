// Script to seed initial data
// Run with: node scripts/seed-data.js

const { MongoClient } = require("mongodb")

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/room_rental_management"

async function seedData() {
  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log("✅ Connected to MongoDB")

    const db = client.db("room_rental_management")
    const collection = db.collection("rooms")

    // Check if data already exists
    const count = await collection.countDocuments()
    if (count > 0) {
      console.log("⚠️  Data already exists, skipping seed")
      return
    }

    const initialRooms = [
      {
        roomNumber: "P101",
        ownerName: "Nguyễn Văn A",
        phone: "0912345678",
        address: "123 Đường ABC, Quận 1, TP.HCM",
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
          "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&auto=format",
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format",
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        roomNumber: "P102",
        ownerName: "Trần Thị B",
        phone: "0987654321",
        address: "456 Đường XYZ, Quận 2, TP.HCM",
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
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format",
          "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format",
        ],
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        roomNumber: "P103",
        ownerName: "Lê Văn C",
        phone: "0901234567",
        address: "789 Đường DEF, Quận 3, TP.HCM",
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
          "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format",
          "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format",
        ],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    await collection.insertMany(initialRooms)
    console.log("🎉 Initial data seeded successfully")
  } catch (error) {
    console.error("❌ Error seeding data:", error)
  } finally {
    await client.close()
  }
}

seedData()
