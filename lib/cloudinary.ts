export class CloudinaryService {
  private static cloudName = process.env.CLOUDINARY_CLOUD_NAME
  private static apiKey = process.env.CLOUDINARY_API_KEY
  private static apiSecret = process.env.CLOUDINARY_API_SECRET

  static async uploadImage(file: File): Promise<string> {
    try {
      if (!this.cloudName) {
        throw new Error("Cloudinary cloud name not configured")
      }

      const formData = new FormData()
      formData.append("file", file)
      formData.append("upload_preset", "room_rental")
      formData.append("folder", "room-rental")

      const response = await fetch(`https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Upload failed: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      return data.secure_url
    } catch (error) {
      console.error("Cloudinary upload error:", error)
      throw new Error(`Failed to upload image: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  static async deleteImage(url: string): Promise<void> {
    try {
      if (!url.includes("cloudinary.com")) return

      const publicId = this.extractPublicIdFromUrl(url)
      if (!publicId) return

      const timestamp = Math.round(new Date().getTime() / 1000)
      const signature = await this.generateSignature(publicId, timestamp)

      const formData = new FormData()
      formData.append("public_id", publicId)
      formData.append("signature", signature)
      formData.append("api_key", this.apiKey!)
      formData.append("timestamp", timestamp.toString())

      await fetch(`https://api.cloudinary.com/v1_1/${this.cloudName}/image/destroy`, {
        method: "POST",
        body: formData,
      })
    } catch (error) {
      console.error("Error deleting from Cloudinary:", error)
    }
  }

  private static extractPublicIdFromUrl(url: string): string | null {
    try {
      const match = url.match(/\/v\d+\/(.+)\.(jpg|jpeg|png|gif|webp)/)
      return match ? match[1] : null
    } catch {
      return null
    }
  }

  private static async generateSignature(publicId: string, timestamp: number): Promise<string> {
    try {
      const crypto = await import("crypto")
      const stringToSign = `public_id=${publicId}&timestamp=${timestamp}${this.apiSecret}`
      return crypto.createHash("sha1").update(stringToSign).digest("hex")
    } catch {
      return ""
    }
  }

  static getOptimizedUrl(url: string, width = 400, height = 300): string {
    if (!url.includes("cloudinary.com")) return url
    return url.replace("/upload/", `/upload/w_${width},h_${height},c_fill,q_auto,f_auto/`)
  }
}
