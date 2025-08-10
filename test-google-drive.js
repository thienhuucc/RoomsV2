// Test Google Drive connection
require("dotenv").config({ path: ".env.local" })

async function testGoogleDriveSetup() {
  console.log("🔍 Testing Google Drive Setup...\n")

  // Check environment variables
  console.log("📋 Environment Variables:")
  console.log("GOOGLE_DRIVE_FOLDER_ID:", process.env.GOOGLE_DRIVE_FOLDER_ID ? "✅ Set" : "❌ Missing")
  console.log("GOOGLE_SERVICE_ACCOUNT_EMAIL:", process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ? "✅ Set" : "❌ Missing")
  console.log(
    "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY:",
    process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ? "✅ Set" : "❌ Missing",
  )

  if (
    !process.env.GOOGLE_DRIVE_FOLDER_ID ||
    !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
    !process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  ) {
    console.log("\n❌ Missing environment variables. Please check your .env.local file")
    return
  }

  console.log("\n🔑 Testing JWT Token Generation...")

  try {
    const jwt = require("jsonwebtoken")

    const credentials = {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }

    console.log("Service Account Email:", credentials.client_email)
    console.log("Private Key Length:", credentials.private_key.length)

    // Test JWT creation
    const token = jwt.sign(
      {
        iss: credentials.client_email,
        scope: "https://www.googleapis.com/auth/drive.file",
        aud: "https://oauth2.googleapis.com/token",
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
      },
      credentials.private_key,
      { algorithm: "RS256" },
    )

    console.log("✅ JWT Token created successfully")
    console.log("Token length:", token.length)

    // Test Google OAuth
    console.log("\n🌐 Testing Google OAuth...")

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: token,
      }),
    })

    const data = await response.json()

    if (data.access_token) {
      console.log("✅ Access token obtained successfully")
      console.log("Token type:", data.token_type)
      console.log("Expires in:", data.expires_in, "seconds")

      // Test Drive API access
      console.log("\n📁 Testing Drive API access...")

      const driveResponse = await fetch(
        `https://www.googleapis.com/drive/v3/files/${process.env.GOOGLE_DRIVE_FOLDER_ID}`,
        {
          headers: {
            Authorization: `Bearer ${data.access_token}`,
          },
        },
      )

      if (driveResponse.ok) {
        const folderInfo = await driveResponse.json()
        console.log("✅ Drive folder accessible")
        console.log("Folder name:", folderInfo.name)
        console.log("Folder ID:", folderInfo.id)

        console.log("\n🎉 ALL TESTS PASSED! Google Drive setup is working correctly!")
        console.log("\n📝 Next steps:")
        console.log("1. Install required packages: npm install jsonwebtoken")
        console.log("2. Start your Next.js app: npm run dev")
        console.log("3. Try uploading images through the UI")
      } else {
        const errorData = await driveResponse.json()
        console.log("❌ Cannot access Drive folder")
        console.log("Error:", errorData)
        console.log("\n🔧 Possible solutions:")
        console.log("1. Check if folder ID is correct")
        console.log("2. Make sure folder is shared with service account")
        console.log("3. Verify service account has Editor permissions")
      }
    } else {
      console.log("❌ Failed to get access token")
      console.log("Error:", data)
      console.log("\n🔧 Possible solutions:")
      console.log("1. Check service account email")
      console.log("2. Verify private key format")
      console.log("3. Make sure Google Drive API is enabled")
    }
  } catch (error) {
    console.log("❌ Error during testing:", error.message)
    console.log("\n🔧 Possible solutions:")
    console.log("1. Install jsonwebtoken: npm install jsonwebtoken")
    console.log("2. Check private key format in .env.local")
    console.log("3. Verify all environment variables are set correctly")
  }
}

testGoogleDriveSetup()
