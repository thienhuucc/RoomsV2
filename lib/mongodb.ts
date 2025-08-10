import { MongoClient, type Db } from "mongodb"

// Kiểm tra environment variable với fallback
const uri = process.env.MONGODB_URI || ""
const options = {}

if (!uri && process.env.NODE_ENV === "production") {
  console.warn("Warning: MONGODB_URI is not set in production environment")
}

let client: MongoClient
let clientPromise: Promise<MongoClient>

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>
  }

  if (!globalWithMongo._mongoClientPromise) {
    if (!uri) {
      // Tạo mock client cho development khi không có URI
      globalWithMongo._mongoClientPromise = Promise.reject(new Error("MongoDB URI not configured"))
    } else {
      client = new MongoClient(uri, options)
      globalWithMongo._mongoClientPromise = client.connect()
    }
  }
  clientPromise = globalWithMongo._mongoClientPromise
} else {
  if (!uri) {
    // Tạo mock client cho production khi không có URI
    clientPromise = Promise.reject(new Error("MongoDB URI not configured"))
  } else {
    client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  try {
    if (!uri) {
      throw new Error("MongoDB URI is not configured. Please set MONGODB_URI environment variable.")
    }

    const client = await clientPromise
    const db = client.db("room_rental_management")
    return { client, db }
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error)
    throw error
  }
}

// Health check function
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    if (!uri) return false
    const { client } = await connectToDatabase()
    await client.db("admin").command({ ping: 1 })
    return true
  } catch (error) {
    console.error("Database health check failed:", error)
    return false
  }
}

export default clientPromise
