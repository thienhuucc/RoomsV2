"use client"

import type React from "react"
import { X, MapPin, Calendar, Phone, User } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import ImageCarousel from "./image-carousel"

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

interface RoomDetailModalProps {
  room: Room
  onClose: () => void
}

export default function RoomDetailModal({ room, onClose }: RoomDetailModalProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + "đ"
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Chưa xác định"
    return new Date(dateString).toLocaleDateString("vi-VN")
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const totalCost = room.rentPrice + room.commission + room.serviceFee + room.parkingFee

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
          className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-4 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Phòng {room.roomNumber}</h3>
                <p className="text-rose-100 text-sm flex items-center mt-1">
                  <MapPin className="h-3 w-3 mr-1" />
                  {room.address}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    room.status === "available" ? "bg-emerald-500/20 text-emerald-100" : "bg-red-500/20 text-red-100"
                  }`}
                >
                  {room.status === "available" ? "Còn trống" : "Đã thuê"}
                </div>
                <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
            <div className="p-6">
              {/* Image Gallery */}
              <div className="mb-6">
                <ImageCarousel images={room.images} size="large" />
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Basic Info */}
                <div className="lg:col-span-2 space-y-4">
                  <h4 className="font-semibold text-gray-800 border-b pb-2">Thông tin cơ bản</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <User className="h-4 w-4 text-rose-500" />
                      <div>
                        <p className="text-xs text-gray-600">Chủ phòng</p>
                        <p className="font-medium">{room.ownerName}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Phone className="h-4 w-4 text-rose-500" />
                      <div>
                        <p className="text-xs text-gray-600">Điện thoại</p>
                        <p className="font-medium">{room.phone}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg md:col-span-2">
                      <Calendar className="h-4 w-4 text-rose-500" />
                      <div>
                        <p className="text-xs text-gray-600">Ngày có thể thuê</p>
                        <p className="font-medium">{formatDate(room.availableDate)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Utilities */}
                  <div className="mt-6">
                    <h4 className="font-semibold text-gray-800 border-b pb-2 mb-4">Tiện ích & Dịch vụ</h4>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-3 bg-amber-50 rounded-lg">
                        <div className="text-lg mb-1">⚡</div>
                        <p className="text-xs text-gray-600">Điện</p>
                        <p className="text-sm font-medium">{room.electricityRate}</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg mb-1">💧</div>
                        <p className="text-xs text-gray-600">Nước</p>
                        <p className="text-sm font-medium">{room.waterRate}</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-lg mb-1">🗑️</div>
                        <p className="text-xs text-gray-600">Rác</p>
                        <p className="text-sm font-medium">{room.garbageFee}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cost Summary */}
                <div>
                  <h4 className="font-semibold text-gray-800 border-b pb-2 mb-4">Chi phí</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                      <span className="text-sm">Giá thuê</span>
                      <span className="font-bold text-emerald-600">{formatPrice(room.rentPrice)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm">Hoa hồng</span>
                      <span className="font-medium">{formatPrice(room.commission)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm">Phí dịch vụ</span>
                      <span className="font-medium">{formatPrice(room.serviceFee)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm">Phí xe</span>
                      <span className="font-medium">{formatPrice(room.parkingFee)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-rose-500 text-white rounded-lg">
                      <span className="font-medium">Tổng/tháng</span>
                      <span className="font-bold text-lg">{formatPrice(totalCost)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-3 flex justify-center border-t">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-rose-500 text-white font-medium rounded-lg hover:bg-rose-600 transition-colors"
            >
              Đóng
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
