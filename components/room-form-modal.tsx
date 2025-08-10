"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { X, Upload, AlertCircle, ImageIcon, Trash2, Save, Loader } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface Room {
  id: number
  roomNumber: string
  ownerName: string
  phone: string
  address: string
  availableDate: string | null
  rentPrice: number
  commission: number
  serviceFee: number
  parkingFee: number
  electricityRate: string
  waterRate: string
  garbageFee: string
  status: "available" | "rented"
  images: string[]
  isActive: boolean
}

interface RoomFormModalProps {
  room?: Room | null
  onClose: () => void
  onSubmit: (data: any) => void
}

export default function RoomFormModal({ room, onClose, onSubmit }: RoomFormModalProps) {
  const [formData, setFormData] = useState({
    roomNumber: "",
    ownerName: "",
    phone: "",
    address: "",
    availableDate: "",
    rentPrice: 0,
    commission: 0,
    serviceFee: 0,
    parkingFee: 0,
    electricityRate: "3.500đ/kWh",
    waterRate: "20.000đ/người",
    garbageFee: "30.000đ/phòng",
    status: "available" as "available" | "rented",
    images: [] as string[],
    isActive: true,
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [uploadProgress, setUploadProgress] = useState<string>("")

  useEffect(() => {
    if (room) {
      setFormData({
        roomNumber: room.roomNumber,
        ownerName: room.ownerName,
        phone: room.phone,
        address: room.address,
        availableDate: room.availableDate || "",
        rentPrice: room.rentPrice,
        commission: room.commission,
        serviceFee: room.serviceFee,
        parkingFee: room.parkingFee,
        electricityRate: room.electricityRate,
        waterRate: room.waterRate,
        garbageFee: room.garbageFee,
        status: room.status,
        images: room.images || [],
        isActive: room.isActive,
      })
    }
  }, [room])

  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!formData.roomNumber.trim()) {
      errors.roomNumber = "Số phòng là bắt buộc"
    }
    if (!formData.ownerName.trim()) {
      errors.ownerName = "Tên chủ căn hộ là bắt buộc"
    }
    if (!formData.phone.trim()) {
      errors.phone = "Số điện thoại là bắt buộc"
    }
    if (!formData.address.trim()) {
      errors.address = "Địa chỉ là bắt buộc"
    }
    if (formData.rentPrice <= 0) {
      errors.rentPrice = "Giá thuê phải lớn hơn 0"
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? (value === "" ? 0 : Number.parseFloat(value) || 0) : value,
    }))

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    setUploadProgress("Đang tải ảnh...")
    setError(null)

    try {
      const uploadFormData = new FormData()
      Array.from(files).forEach((file) => {
        uploadFormData.append("files", file)
      })

      console.log("Starting upload...")
      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      console.log("Upload response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error("Upload error:", errorData)
        throw new Error(errorData.error || "Lỗi khi tải ảnh")
      }

      const result = await response.json()
      console.log("Upload result:", result)

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...result.urls],
      }))

      setUploadProgress(`Tải lên thành công ${result.urls.length} ảnh!`)
      setTimeout(() => setUploadProgress(""), 2000)
    } catch (error: any) {
      console.error("Upload error:", error)
      setError(error.message || "Có lỗi xảy ra khi tải ảnh")
      setUploadProgress("")
    } finally {
      setIsUploading(false)
      e.target.value = ""
    }
  }

  const removeImage = async (indexToRemove: number) => {
    const imageUrl = formData.images[indexToRemove]
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove),
    }))

    try {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: imageUrl }),
      })
    } catch (error) {
      console.warn("Failed to delete image:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      if (!validateForm()) {
        setIsSubmitting(false)
        return
      }
      await onSubmit(formData)
    } catch (error: any) {
      setError(error.message || "Có lỗi xảy ra khi lưu thông tin phòng")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={handleBackdropClick}>
        <motion.div
          className="fixed inset-0 bg-black/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        <motion.div
          className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[95vh] overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-4 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">{room ? "Chỉnh sửa phòng" : "Thêm phòng mới"}</h3>
                <p className="text-rose-100 text-sm">
                  {room ? "Cập nhật thông tin phòng" : "Điền thông tin phòng mới"}
                </p>
              </div>
              <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="overflow-y-auto max-h-[calc(95vh-140px)]">
            <form onSubmit={handleSubmit} className="p-6">
              {/* Error/Progress Messages */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-r-lg flex items-center">
                  <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              )}

              {uploadProgress && (
                <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg flex items-center">
                  {isUploading && <Loader className="h-4 w-4 text-blue-500 mr-2 animate-spin" />}
                  <span className="text-blue-700 text-sm">{uploadProgress}</span>
                </div>
              )}

              <div className="space-y-6">
                {/* Basic Information */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4">Thông tin cơ bản</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: "roomNumber", label: "Số phòng", type: "text", required: true },
                      { name: "ownerName", label: "Tên chủ căn hộ", type: "text", required: true },
                      { name: "phone", label: "Số điện thoại", type: "text", required: true },
                      { name: "availableDate", label: "Ngày trống", type: "date", required: false },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </label>
                        <input
                          type={field.type}
                          name={field.name}
                          value={formData[field.name as keyof typeof formData]}
                          onChange={handleInputChange}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                            fieldErrors[field.name] ? "border-red-500 bg-red-50" : "border-gray-300"
                          }`}
                          required={field.required}
                        />
                        {fieldErrors[field.name] && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors[field.name]}</p>
                        )}
                      </div>
                    ))}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Địa chỉ <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                          fieldErrors.address ? "border-red-500 bg-red-50" : "border-gray-300"
                        }`}
                        required
                      />
                      {fieldErrors.address && <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p>}
                    </div>
                  </div>
                </div>

                {/* Cost Information */}
                <div className="bg-emerald-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4">Chi phí</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: "rentPrice", label: "Giá thuê", type: "number", required: true, prefix: "đ" },
                      { name: "commission", label: "Hoa hồng", type: "number", prefix: "đ" },
                      { name: "serviceFee", label: "Phí dịch vụ", type: "number", prefix: "đ" },
                      { name: "parkingFee", label: "Phí xe", type: "number", prefix: "đ" },
                      { name: "electricityRate", label: "Tiền điện", type: "text" },
                      { name: "waterRate", label: "Tiền nước", type: "text" },
                      { name: "garbageFee", label: "Tiền rác", type: "text" },
                    ].map((field) => (
                      <div
                        key={field.name}
                        className={
                          field.name.includes("Rate") ||
                          (field.name.includes("Fee") && field.name !== "serviceFee" && field.name !== "parkingFee")
                            ? "md:col-span-2"
                            : ""
                        }
                      >
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </label>
                        <div className="relative">
                          <input
                            type={field.type}
                            name={field.name}
                            value={formData[field.name as keyof typeof formData]}
                            onChange={handleInputChange}
                            className={`w-full ${field.prefix ? "pl-8" : "pl-3"} pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              fieldErrors[field.name] ? "border-red-500 bg-red-50" : "border-gray-300"
                            }`}
                            required={field.required}
                          />
                          {field.prefix && (
                            <span className="absolute left-3 top-2 text-gray-500 text-sm">{field.prefix}</span>
                          )}
                        </div>
                        {fieldErrors[field.name] && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors[field.name]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Image Upload */}
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4">Hình ảnh phòng</h4>

                  <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center">
                    <ImageIcon className="mx-auto h-8 w-8 text-purple-400 mb-2" />
                    <div>
                      <label className="cursor-pointer">
                        <span
                          className={`inline-flex items-center px-4 py-2 bg-purple-500 text-white font-medium rounded-lg hover:bg-purple-600 transition-colors ${
                            isUploading ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                        >
                          {isUploading ? (
                            <>
                              <Loader className="h-4 w-4 mr-2 animate-spin" />
                              Đang tải...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Tải ảnh lên
                            </>
                          )}
                        </span>
                        <input
                          type="file"
                          className="sr-only"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">PNG, JPG, GIF tối đa 5MB</p>
                  </div>

                  {/* Image Preview */}
                  {formData.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 md:grid-cols-6 gap-3">
                      {formData.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={image || "/placeholder.svg"}
                            alt={`Preview ${index + 1}`}
                            className="h-16 w-full object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status */}
                <div className="bg-amber-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-4">Trạng thái</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: "available", label: "Còn trống", color: "emerald" },
                      { value: "rented", label: "Đã thuê", color: "red" },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                          formData.status === option.value
                            ? `border-${option.color}-500 bg-${option.color}-50`
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="status"
                          value={option.value}
                          checked={formData.status === option.value}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, status: e.target.value as "available" | "rented" }))
                          }
                          className="sr-only"
                        />
                        <span className="font-medium text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || isUploading}
              className="px-6 py-2 bg-rose-500 text-white font-medium rounded-lg hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader className="inline w-4 h-4 mr-2 animate-spin" />
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save className="inline h-4 w-4 mr-2" />
                  Lưu lại
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
