import { type NextRequest, NextResponse } from "next/server"
import { CloudinaryService } from "@/lib/cloudinary"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll("files") as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "Không có file nào được chọn" }, { status: 400 })
    }

    console.log(`Uploading ${files.length} files...`)

    const uploadPromises = files.map(async (file, index) => {
      console.log(`Processing file ${index + 1}: ${file.name}, size: ${file.size}`)

      if (!file.type.startsWith("image/")) {
        throw new Error(`File ${file.name} không phải là hình ảnh`)
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error(`File ${file.name} quá lớn (tối đa 5MB)`)
      }

      return await CloudinaryService.uploadImage(file)
    })

    const urls = await Promise.all(uploadPromises)
    console.log(`Successfully uploaded ${urls.length} files`)

    return NextResponse.json({
      success: true,
      urls,
      message: `Tải lên thành công ${urls.length} hình ảnh`,
    })
  } catch (error: any) {
    console.error("Upload error:", error)
    return NextResponse.json(
      {
        error: error.message || "Lỗi khi tải ảnh lên",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    await CloudinaryService.deleteImage(url)
    return NextResponse.json({ success: true, message: "Xóa ảnh thành công" })
  } catch (error: any) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: error.message || "Lỗi khi xóa ảnh" }, { status: 500 })
  }
}
