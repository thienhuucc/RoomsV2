// Test specific image URLs from your upload
const testUrls = [
  "https://drive.google.com/uc?export=view&id=1SgQUOdb2pHeW1ph6LI7rCoB3B1xNoHhA",
  "https://drive.google.com/uc?export=view&id=1hkbUWswi_d8OISjoAGsKncbYqqfxfmPJ",
  "https://drive.google.com/uc?export=view&id=1cUO5Tta7fV2KFAHQTY_gldPB3UsSQmm2",
  "https://drive.google.com/uc?export=view&id=16jal5w4TwqA15zgkyq-gxUHABJfZPlDB",
]

async function testImageUrl(url, index) {
  console.log(`\n🔍 Testing Image ${index + 1}:`)
  console.log(`URL: ${url}`)

  try {
    const response = await fetch(url, { method: "HEAD" })
    console.log(`Status: ${response.status} ${response.statusText}`)
    console.log(`Content-Type: ${response.headers.get("content-type")}`)
    console.log(`Content-Length: ${response.headers.get("content-length")}`)
    console.log(`Accessible: ${response.ok ? "✅ YES" : "❌ NO"}`)

    if (!response.ok) {
      // Try alternative URL format
      const fileId = url.match(/id=([^&]+)/)?.[1]
      if (fileId) {
        const altUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w400-h300`
        console.log(`\n🔄 Trying alternative format: ${altUrl}`)
        const altResponse = await fetch(altUrl, { method: "HEAD" })
        console.log(`Alt Status: ${altResponse.status} ${altResponse.statusText}`)
        console.log(`Alt Accessible: ${altResponse.ok ? "✅ YES" : "❌ NO"}`)
      }
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`)
  }
}

async function testAllUrls() {
  console.log("🧪 Testing all uploaded image URLs...\n")

  for (let i = 0; i < testUrls.length; i++) {
    await testImageUrl(testUrls[i], i)
  }

  console.log("\n📋 Summary:")
  console.log("If images are not accessible, check:")
  console.log("1. Google Drive folder permissions")
  console.log("2. Service account has Editor access")
  console.log('3. Files are set to "Anyone with link can view"')
}

testAllUrls()
