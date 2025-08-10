"use client"

import { motion } from "framer-motion"
import { Home, Users, DollarSign, TrendingUp } from "lucide-react"

interface StatsCardsProps {
  totalRooms: number
  availableRooms: number
  rentedRooms: number
  totalRevenue: number
}

export default function StatsCards({ totalRooms, availableRooms, rentedRooms, totalRevenue }: StatsCardsProps) {
  const stats = [
    {
      title: "Tổng phòng",
      value: totalRooms,
      icon: Home,
      color: "bg-rose-500",
      bgColor: "bg-rose-50",
      textColor: "text-rose-600",
    },
    {
      title: "Phòng trống",
      value: availableRooms,
      icon: Users,
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
    },
    {
      title: "Đã thuê",
      value: rentedRooms,
      icon: TrendingUp,
      color: "bg-amber-500",
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
    },
    {
      title: "Doanh thu",
      value: `${new Intl.NumberFormat("vi-VN").format(totalRevenue)}đ`,
      icon: DollarSign,
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          className={`${stat.bgColor} rounded-xl p-4 border border-gray-200`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-medium ${stat.textColor} mb-1`}>{stat.title}</p>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className={`p-2 rounded-lg ${stat.color}`}>
              <stat.icon className="h-4 w-4 text-white" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
