"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign, Home, Users, Star, Award, Target } from "lucide-react"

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
  createdAt?: Date
}

interface StatisticsDashboardProps {
  rooms: Room[]
}

export default function StatisticsDashboard({ rooms }: StatisticsDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("month")

  // Calculate statistics
  const totalRooms = rooms.length
  const availableRooms = rooms.filter((room) => room.status === "available").length
  const rentedRooms = rooms.filter((room) => room.status === "rented").length
  const totalRevenue = rooms.reduce((sum, room) => sum + room.rentPrice, 0)
  const averagePrice = totalRooms > 0 ? totalRevenue / totalRooms : 0
  const occupancyRate = totalRooms > 0 ? (rentedRooms / totalRooms) * 100 : 0

  // Price distribution data
  const priceRanges = [
    { range: "2-3 triệu", min: 2000000, max: 3000000, color: "#8884d8" },
    { range: "3-4 triệu", min: 3000000, max: 4000000, color: "#82ca9d" },
    { range: "4-5 triệu", min: 4000000, max: 5000000, color: "#ffc658" },
    { range: "5-6 triệu", min: 5000000, max: 6000000, color: "#ff7300" },
    { range: "6+ triệu", min: 6000000, max: Number.POSITIVE_INFINITY, color: "#ff0000" },
  ]

  const priceDistribution = priceRanges.map((range) => ({
    name: range.range,
    value: rooms.filter((room) => room.rentPrice >= range.min && room.rentPrice < range.max).length,
    color: range.color,
  }))

  // Status distribution
  const statusData = [
    { name: "Đang trống", value: availableRooms, color: "#10b981" },
    { name: "Đã thuê", value: rentedRooms, color: "#ef4444" },
  ]

  // Monthly revenue trend (simulated)
  const monthlyData = [
    { month: "T1", revenue: 45000000, rooms: 12 },
    { month: "T2", revenue: 52000000, rooms: 14 },
    { month: "T3", revenue: 48000000, rooms: 13 },
    { month: "T4", revenue: 58000000, rooms: 15 },
    { month: "T5", revenue: 62000000, rooms: 16 },
    { month: "T6", revenue: totalRevenue, rooms: totalRooms },
  ]

  // Area distribution
  const areaData = rooms.reduce((acc: any[], room) => {
    const area = room.address.split(",").slice(-2)[0]?.trim() || "Khác"
    const existing = acc.find((item) => item.area === area)
    if (existing) {
      existing.count += 1
      existing.revenue += room.rentPrice
    } else {
      acc.push({ area, count: 1, revenue: room.rentPrice })
    }
    return acc
  }, [])

  const stats = [
    {
      title: "Tổng phòng",
      value: totalRooms,
      change: "+12%",
      trend: "up",
      icon: Home,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-100",
    },
    {
      title: "Phòng trống",
      value: availableRooms,
      change: "-5%",
      trend: "down",
      icon: Users,
      color: "from-green-500 to-green-600",
      bgColor: "from-green-50 to-green-100",
    },
    {
      title: "Tỷ lệ lấp đầy",
      value: `${occupancyRate.toFixed(1)}%`,
      change: "+8%",
      trend: "up",
      icon: Target,
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 to-purple-100",
    },
    {
      title: "Doanh thu",
      value: `${(totalRevenue / 1000000).toFixed(1)}M`,
      change: "+15%",
      trend: "up",
      icon: DollarSign,
      color: "from-orange-500 to-orange-600",
      bgColor: "from-orange-50 to-orange-100",
    },
    {
      title: "Giá trung bình",
      value: `${(averagePrice / 1000000).toFixed(1)}M`,
      change: "+3%",
      trend: "up",
      icon: Award,
      color: "from-pink-500 to-pink-600",
      bgColor: "from-pink-50 to-pink-100",
    },
    {
      title: "Phòng mới",
      value: "3",
      change: "+2",
      trend: "up",
      icon: Star,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "from-indigo-50 to-indigo-100",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        className="flex flex-col md:flex-row justify-between items-start md:items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            📊 Thống kê & Phân tích
          </h2>
          <p className="text-gray-600 mt-2">Tổng quan chi tiết về tình hình kinh doanh phòng trọ</p>
        </div>
        <div className="flex space-x-2 mt-4 md:mt-0">
          {["week", "month", "quarter", "year"].map((period) => (
            <motion.button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedPeriod === period
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {period === "week" && "Tuần"}
              {period === "month" && "Tháng"}
              {period === "quarter" && "Quý"}
              {period === "year" && "Năm"}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-white/50`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div
                className={`flex items-center text-sm font-medium ${
                  stat.trend === "up" ? "text-green-600" : "text-red-600"
                }`}
              >
                {stat.trend === "up" ? (
                  <TrendingUp className="h-4 w-4 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 mr-1" />
                )}
                {stat.change}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Trend */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">📈 Xu hướng doanh thu</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#666" />
              <YAxis stroke="#666" tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
              <Tooltip
                formatter={(value: any) => [`${(value / 1000000).toFixed(1)}M đ`, "Doanh thu"]}
                labelStyle={{ color: "#666" }}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Status Distribution */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">🏠 Tình trạng phòng</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: any, name: any) => [value, name]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-6 mt-4">
            {statusData.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm font-medium text-gray-600">
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Price Distribution */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">💰 Phân bố giá thuê</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip
                formatter={(value: any) => [value, "Số phòng"]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {priceDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Area Distribution */}
        <motion.div
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">📍 Phân bố theo khu vực</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={areaData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#666" />
              <YAxis dataKey="area" type="category" stroke="#666" width={80} />
              <Tooltip
                formatter={(value: any, name: any) => [
                  name === "count" ? `${value} phòng` : `${(value / 1000000).toFixed(1)}M đ`,
                  name === "count" ? "Số phòng" : "Doanh thu",
                ]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                }}
              />
              <Bar dataKey="count" fill="#8884d8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <motion.div
        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 border border-blue-100"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">🎯 Chỉ số hiệu suất</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{occupancyRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Tỷ lệ lấp đầy</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${occupancyRate}%` }}
              ></div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{(averagePrice / 1000000).toFixed(1)}M</div>
            <div className="text-sm text-gray-600">Giá trung bình</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div className="bg-green-600 h-2 rounded-full w-3/4 transition-all duration-500"></div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{(totalRevenue / 1000000).toFixed(1)}M</div>
            <div className="text-sm text-gray-600">Tổng doanh thu</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div className="bg-purple-600 h-2 rounded-full w-4/5 transition-all duration-500"></div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">{totalRooms}</div>
            <div className="text-sm text-gray-600">Tổng số phòng</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div className="bg-orange-600 h-2 rounded-full w-full transition-all duration-500"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
