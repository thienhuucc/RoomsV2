"use client"

import React from "react"
import { AlertCircle, RefreshCw } from "lucide-react"

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error?: Error; retry?: () => void }>
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo)
  }

  retry = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback
      return <FallbackComponent error={this.state.error} retry={this.retry} />
    }

    return this.props.children
  }
}

function DefaultErrorFallback({ error, retry }: { error?: Error; retry?: () => void }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="mb-4">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Có lỗi xảy ra</h2>
        <p className="text-gray-600 mb-4">
          {error?.message?.includes("Database connection failed")
            ? "Không thể kết nối đến cơ sở dữ liệu. Vui lòng kiểm tra cấu hình MongoDB."
            : "Ứng dụng gặp lỗi không mong muốn. Vui lòng thử lại."}
        </p>
        {error && (
          <details className="text-left bg-gray-50 rounded p-3 mb-4">
            <summary className="cursor-pointer text-sm font-medium text-gray-700">Chi tiết lỗi</summary>
            <pre className="text-xs text-gray-600 mt-2 overflow-auto">{error.message}</pre>
          </details>
        )}
        <button
          onClick={retry}
          className="inline-flex items-center px-4 py-2 bg-rose-500 text-white font-medium rounded-lg hover:bg-rose-600 transition-colors"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Thử lại
        </button>
      </div>
    </div>
  )
}
