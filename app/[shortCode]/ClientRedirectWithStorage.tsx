"use client"

import { useEffect, useState } from "react"
import ClientRedirect from "./redirect-client"

interface ClientRedirectWithStorageProps {
  shortCode: string
}

export default function ClientRedirectWithStorage({ shortCode }: ClientRedirectWithStorageProps) {
  const [originalUrl, setOriginalUrl] = useState<string | null>(null)

  useEffect(() => {
    // Get the original URL from localStorage
    const storedUrl = localStorage.getItem(`shortUrl_${shortCode}`)
    if (storedUrl) {
      // Immediate redirect without showing loading page
      window.location.href = storedUrl.startsWith("http") ? storedUrl : `https://${storedUrl}`
    } else {
      // Fallback to example.com if not found
      window.location.href = "https://example.com"
    }
  }, [shortCode])

  if (!originalUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return <ClientRedirect url={originalUrl} />
}
