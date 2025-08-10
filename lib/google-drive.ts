// Google Drive API configuration
const GOOGLE_DRIVE_API_KEY = process.env.GOOGLE_DRIVE_API_KEY
const GOOGLE_DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID

export class GoogleDriveService {
  private static async getAccessToken() {
    // Dynamic import để tránh lỗi build
    const jwt = await import("jsonwebtoken")

    // Sử dụng Service Account để authenticate
    const credentials = {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }

    if (!credentials.client_email || !credentials.private_key) {
      throw new Error("Missing Google Service Account credentials")
    }

    const token = jwt.default.sign(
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

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Failed to get access token: ${errorData.error}`)
    }

    const data = await response.json()
    return data.access_token
  }

  static async uploadImage(file: File): Promise<string> {
    try {
      if (!GOOGLE_DRIVE_FOLDER_ID) {
        throw new Error("Google Drive folder ID not configured")
      }

      const accessToken = await this.getAccessToken()

      // Convert file to arrayBuffer
      const arrayBuffer = await file.arrayBuffer()

      // Upload metadata first
      const metadata = {
        name: `room_${Date.now()}_${file.name}`,
        parents: [GOOGLE_DRIVE_FOLDER_ID],
      }

      const metadataResponse = await fetch("https://www.googleapis.com/drive/v3/files", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metadata),
      })

      if (!metadataResponse.ok) {
        const errorData = await metadataResponse.json()
        throw new Error(`Failed to create file metadata: ${errorData.error?.message || "Unknown error"}`)
      }

      const fileMetadata = await metadataResponse.json()
      const fileId = fileMetadata.id

      // Upload file content
      const uploadResponse = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": file.type,
          },
          body: arrayBuffer,
        },
      )

      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload file content: ${uploadResponse.statusText}`)
      }

      // Make file publicly viewable with more specific permissions
      const permissionResponse = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: "reader",
          type: "anyone",
          allowFileDiscovery: false,
        }),
      })

      if (!permissionResponse.ok) {
        console.warn("Failed to set public permissions, but file was uploaded")
      }

      // Wait a moment for permissions to propagate
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Return thumbnail URL which is more reliable for display
      return `https://drive.google.com/thumbnail?id=${fileId}&sz=w800-h600`
    } catch (error) {
      console.error("Error uploading to Google Drive:", error)
      throw new Error(
        `Failed to upload image to Google Drive: ${error instanceof Error ? error.message : "Unknown error"}`,
      )
    }
  }

  static async deleteImage(url: string): Promise<void> {
    try {
      const fileId = this.extractFileIdFromUrl(url)
      if (!fileId) return

      const accessToken = await this.getAccessToken()

      await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
    } catch (error) {
      console.error("Error deleting from Google Drive:", error)
    }
  }

  private static extractFileIdFromUrl(url: string): string | null {
    // Handle multiple URL formats
    const patterns = [
      /[?&]id=([^&]+)/, // uc?id= or thumbnail?id=
      /\/file\/d\/([^/]+)/, // /file/d/ID/
      /\/open\?id=([^&]+)/, // /open?id=
    ]

    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) return match[1]
    }

    return null
  }

  // Helper method to get multiple URL formats for an image
  static getImageUrls(fileId: string) {
    return {
      thumbnail: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800-h600`,
      direct: `https://drive.google.com/uc?export=view&id=${fileId}`,
      preview: `https://drive.google.com/file/d/${fileId}/preview`,
    }
  }
}
