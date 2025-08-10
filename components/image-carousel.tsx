"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { CloudinaryService } from "@/lib/cloudinary"

interface ImageCarouselProps {
  images: string[]
  size?: "small" | "large"
}

export default function ImageCarousel({ images, size = "small" }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set())

  const validImages = images?.length > 0 ? images : []
  const fallbackImages = ["/placeholder.svg?height=300&width=400&text=No+Image"]
  const displayImages = validImages.length > 0 ? validImages : fallbackImages

  const handleImageError = (index: number) => {
    setImageErrors((prev) => new Set([...prev, index]))
  }

  const getImageSrc = (image: string, index: number) => {
    if (imageErrors.has(index)) {
      return `/placeholder.svg?height=300&width=400&text=Error`
    }

    if (image && image.includes("cloudinary.com")) {
      const dimensions = size === "small" ? { width: 120, height: 80 } : { width: 600, height: 400 }
      return CloudinaryService.getOptimizedUrl(image, dimensions.width, dimensions.height)
    }

    return image || `/placeholder.svg?height=300&width=400&text=No+Image`
  }

  if (!displayImages || displayImages.length === 0) {
    return (
      <div
        className={`${
          size === "small" ? "h-12 w-16" : "h-48 w-full"
        } bg-gray-100 rounded-lg flex items-center justify-center border`}
      >
        <ImageIcon className={`${size === "small" ? "h-4 w-4" : "h-8 w-8"} text-gray-400`} />
      </div>
    )
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % displayImages.length)
  }

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length)
  }

  return (
    <div
      className={`relative ${
        size === "small" ? "h-12 w-16" : "h-48 w-full"
      } rounded-lg overflow-hidden group bg-gray-50 border`}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={getImageSrc(displayImages[currentIndex], currentIndex)}
          alt={`Room image ${currentIndex + 1}`}
          className="w-full h-full object-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onError={() => handleImageError(currentIndex)}
          onLoad={() => {
            setImageErrors((prev) => {
              const newSet = new Set(prev)
              newSet.delete(currentIndex)
              return newSet
            })
          }}
        />
      </AnimatePresence>

      {displayImages.length > 1 && (
        <>
          {size === "large" && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-3 w-3" />
              </button>
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                {displayImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      index === currentIndex ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {size === "small" && (
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/50 cursor-pointer"
              onClick={nextImage}
            >
              <span className="text-white text-xs">+{displayImages.length - 1}</span>
            </div>
          )}
        </>
      )}

      {size === "small" && displayImages.length > 1 && (
        <div className="absolute top-0.5 right-0.5 bg-black/60 text-white text-xs px-1 py-0.5 rounded text-[10px]">
          {currentIndex + 1}/{displayImages.length}
        </div>
      )}
    </div>
  )
}
