import type { ObjectId } from "mongodb"

export interface Room {
  _id?: ObjectId
  id?: number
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
  createdAt: Date
  updatedAt: Date
}

export interface RoomCreateInput {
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

export interface RoomFilters {
  search?: string
  priceRange?: string
  status?: string
  area?: string
  page?: number
  limit?: number
}
