"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, ChevronLeft, ChevronRight, Filter, AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import ImageCarousel from "./image-carousel"
import RoomDetailModal from "./room-detail-modal"
import RoomFormModal from "./room-form-modal"
import StatsCards from "./stats-cards"
import StatisticsDashboard from "./statistics-dashboard"
import { ErrorBoundary } from "./error-boundary"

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
  _id?: string
}

function RoomManagementContent() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("rooms")
  const [filters, setFilters] = useState({
    search: "",
    priceRange: "",
    status: "",
    area: "",
  })
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  })
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showFormModal, setShowFormModal] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  const fetchRooms = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({
        ...filters,
        page: pagination.page.toString(),
        limit: "10",
      })

      const response = await fetch(`/api/rooms?${params}`)
      const data = await response.json()

      if (data.error) {
        setError(data.error)
        setRooms([])
        setPagination({ page: 1, totalPages: 1, total: 0 })
      } else {
        setRooms(data.rooms || [])
        setPagination({
          page: data.page || 1,
          totalPages: data.totalPages || 1,
          total: data.total || 0,
        })
      }
    } catch (error) {
      console.error("Error fetching rooms:", error)
      setError("Không thể tải danh sách phòng. Vui lòng kiểm tra kết nối mạng.")
      setRooms([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [filters, pagination.page])

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }))
  }

  const handleAddRoom = () => {
    setEditingRoom(null)
    setShowFormModal(true)
  }

  const handleEditRoom = (room: Room, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingRoom(room)
    setShowFormModal(true)
  }

  const handleDeleteRoom = async (roomId: number | string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("Bạn có chắc chắn muốn xóa phòng này?")) {
      try {
        const response = await fetch(`/api/rooms?id=${roomId}`, { method: "DELETE" })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Failed to delete room")
        }

        fetchRooms()
        alert("Xóa phòng thành công!")
      } catch (error: any) {
        console.error("Error deleting room:", error)
        alert(error.message || "Có lỗi xảy ra khi xóa phòng")
      }
    }
  }

  const handleToggleActive = async (room: Room, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const response = await fetch("/api/rooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: room._id || room.id,
          isActive: !room.isActive,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Failed to update room status")
      }

      fetchRooms()
    } catch (error: any) {
      console.error("Error toggling room status:", error)
      alert(error.message || "Có lỗi xảy ra khi cập nhật trạng thái phòng")
    }
  }

  const handleRoomClick = (room: Room) => {
    setSelectedRoom(room)
    setShowDetailModal(true)
  }

  const handleFormSubmit = async (formData: any) => {
    try {
      const method = editingRoom ? "PUT" : "POST"
      const body = editingRoom ? { ...formData, _id: editingRoom._id || editingRoom.id } : formData

      const response = await fetch("/api/rooms", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Failed to save room")
      }

      setShowFormModal(false)
      fetchRooms()
      alert(editingRoom ? "Cập nhật phòng thành công!" : "Thêm phòng thành công!")
    } catch (error: any) {
      console.error("Error saving room:", error)
      throw error
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + "đ"
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("vi-VN")
  }

  const availableRooms = rooms.filter((room) => room.status === "available").length
  const rentedRooms = rooms.filter((room) => room.status === "rented").length
  const totalRevenue = rooms.reduce((sum, room) => sum + room.rentPrice, 0)

  // Show error state
  if (error && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Lỗi kết nối</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchRooms}
            className="px-4 py-2 bg-rose-500 text-white font-medium rounded-lg hover:bg-rose-600 transition-colors"
          >
            Thử lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý phòng trọ</h1>
            <p className="text-gray-600 mt-1">Quản lý thông tin các phòng trọ hiệu quả</p>
          </div>
          <div className="flex space-x-3 mt-4 md:mt-0">
            {/* Tab Navigation */}
            <div className="flex bg-white rounded-lg p-1 shadow-sm border">
              <button
                onClick={() => setActiveTab("rooms")}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === "rooms" ? "bg-rose-500 text-white" : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Danh sách phòng
              </button>
              <button
                onClick={() => setActiveTab("statistics")}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === "statistics" ? "bg-rose-500 text-white" : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Thống kê
              </button>
            </div>

            {activeTab === "rooms" && (
              <Button onClick={handleAddRoom} className="bg-emerald-500 hover:bg-emerald-600 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Thêm phòng
              </Button>
            )}
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "rooms" ? (
            <motion.div
              key="rooms"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Stats Cards */}
              <StatsCards
                totalRooms={pagination.total}
                availableRooms={availableRooms}
                rentedRooms={rentedRooms}
                totalRevenue={totalRevenue}
              />

              {/* Search and Filter */}
              <Card className="mb-6">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <Filter className="h-4 w-4 text-rose-500 mr-2" />
                    <h3 className="font-medium text-gray-800">Bộ lọc tìm kiếm</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Số phòng, tên chủ..."
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                          value={filters.search}
                          onChange={(e) => handleFilterChange("search", e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Giá thuê</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                        value={filters.priceRange}
                        onChange={(e) => handleFilterChange("priceRange", e.target.value)}
                      >
                        <option value="">Tất cả</option>
                        <option value="2000000-3000000">2-3 triệu</option>
                        <option value="3000000-4000000">3-4 triệu</option>
                        <option value="4000000-5000000">4-5 triệu</option>
                        <option value="5000000-6000000">5-6 triệu</option>
                        <option value="7000000-999999999">7 triệu+</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                        value={filters.status}
                        onChange={(e) => handleFilterChange("status", e.target.value)}
                      >
                        <option value="">Tất cả</option>
                        <option value="available">Còn trống</option>
                        <option value="rented">Đã thuê</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Khu vực</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                        value={filters.area}
                        onChange={(e) => handleFilterChange("area", e.target.value)}
                      >
                        <option value="">Tất cả</option>
                        <option value="Gò Vấp">Gò Vấp</option>
                        <option value="Quận 12">Quận 12</option>
                        <option value="Tân Bình">Tân Bình</option>
                        <option value="Phú Nhuận">Phú Nhuận</option>
                        <option value="Thủ Đức">Thủ Đức</option>
                        <option value="Quận 7">Quận 7</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Room List */}
              <Card>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          "Hình ảnh",
                          "Phòng",
                          "Chủ phòng",
                          "Địa chỉ",
                          "Ngày trống",
                          "Giá thuê",
                          "Trạng thái",
                          "Hành động",
                        ].map((header) => (
                          <th
                            key={header}
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-rose-500"></div>
                              <span className="ml-2 text-gray-600">Đang tải...</span>
                            </div>
                          </td>
                        </tr>
                      ) : rooms.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                            {error ? "Không thể tải dữ liệu" : "Không có dữ liệu"}
                          </td>
                        </tr>
                      ) : (
                        rooms.map((room) => (
                          <tr
                            key={room.id}
                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => handleRoomClick(room)}
                          >
                            <td className="px-4 py-3">
                              <ImageCarousel images={room.images} size="small" />
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-gray-900">{room.roomNumber}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-gray-900">{room.ownerName}</div>
                              <div className="text-sm text-gray-500">{room.phone}</div>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">{room.address}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{formatDate(room.availableDate)}</td>
                            <td className="px-4 py-3 text-sm font-medium text-rose-600">
                              {formatPrice(room.rentPrice)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={room.status === "available" ? "default" : "destructive"}
                                className={
                                  room.status === "available"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-red-100 text-red-800"
                                }
                              >
                                {room.status === "available" ? "Còn trống" : "Đã thuê"}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right text-sm font-medium">
                              <div className="flex justify-end space-x-1">
                                <button
                                  className="text-rose-600 hover:text-rose-900 p-1 hover:bg-rose-50 rounded transition-colors"
                                  onClick={(e) => handleEditRoom(room, e)}
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
                                  onClick={(e) => handleDeleteRoom(room.id, e)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={room.isActive}
                                    onChange={(e) => handleToggleActive(room, e)}
                                  />
                                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                                </label>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Trước
                    </button>
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.totalPages}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                    >
                      Sau
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Hiển thị <span className="font-medium">{(pagination.page - 1) * 10 + 1}</span> đến{" "}
                        <span className="font-medium">{Math.min(pagination.page * 10, pagination.total)}</span> trên{" "}
                        <span className="font-medium">{pagination.total}</span> phòng
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <button
                          onClick={() => handlePageChange(pagination.page - 1)}
                          disabled={pagination.page === 1}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === pagination.page
                                ? "z-10 bg-rose-50 border-rose-500 text-rose-600"
                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange(pagination.page + 1)}
                          disabled={pagination.page === pagination.totalPages}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="statistics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <StatisticsDashboard rooms={rooms} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals */}
        <AnimatePresence>
          {showDetailModal && selectedRoom && (
            <RoomDetailModal room={selectedRoom} onClose={() => setShowDetailModal(false)} />
          )}

          {showFormModal && (
            <RoomFormModal room={editingRoom} onClose={() => setShowFormModal(false)} onSubmit={handleFormSubmit} />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function RoomManagement() {
  return (
    <ErrorBoundary>
      <RoomManagementContent />
    </ErrorBoundary>
  )
}
