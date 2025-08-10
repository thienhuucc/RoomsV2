// Simple test without jsonwebtoken dependency
console.log("🔍 Testing environment variables...")

require("dotenv").config({ path: ".env.local" })

console.log("GOOGLE_DRIVE_FOLDER_ID:", process.env.GOOGLE_DRIVE_FOLDER_ID ? "✅ Set" : "❌ Missing")
console.log("GOOGLE_SERVICE_ACCOUNT_EMAIL:", process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ? "✅ Set" : "❌ Missing")
console.log(
  "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY:",
  process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ? "✅ Set" : "❌ Missing",
)

if (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY) {
  const keyLength = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.length
  console.log("Private key length:", keyLength)
  console.log("Private key starts with:", process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.substring(0, 50) + "...")
}

console.log("\n✅ Environment check complete!")
console.log("Now run: npm install jsonwebtoken @types/jsonwebtoken")
console.log("Then run: npm run dev")
