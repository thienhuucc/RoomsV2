require("dotenv").config({ path: ".env.local" })
const { MongoClient } = require("mongodb")

async function fixImageUrls() {
  console.log("🔧 Fixing Google Drive image URLs...")

  const client = new MongoClient(process.env.MONGODB_URI)

  try {
    await client.connect()
    const db = client.db("room_rental_management")
    const collection = db.collection("rooms")

    // Get all rooms with images
    const rooms = await collection.find({ images: { $exists: true, $ne: [] } }).toArray()

    console.log(`Found ${rooms.length} rooms with images`)

    for (const room of rooms) {
      let hasChanges = false
      const fixedImages = room.images.map((url) => {
        if (url && url.includes("drive.google.com") && !url.includes("export=view")) {
          // Extract file ID and create proper URL
          const fileIdMatch = url.match(/[?&]id=([^&]+)/)
          if (fileIdMatch) {
            const fileId = fileIdMatch[1]
            const newUrl = `https://drive.google.com/uc?export=view&id=${fileId}`
            console.log(`Fixing URL for room ${room.roomNumber}:`)
            console.log(`  Old: ${url}`)
            console.log(`  New: ${newUrl}`)
            hasChanges = true
            return newUrl
          }
        }
        return url
      })

      if (hasChanges) {
        await collection.updateOne({ _id: room._id }, { $set: { images: fixedImages } })
        console.log(`✅ Updated room ${room.roomNumber}`)
      }
    }

    console.log("🎉 All image URLs have been fixed!")
  } catch (error) {
    console.error("❌ Error fixing URLs:", error)
  } finally {
    await client.close()
  }
}

fixImageUrls()
