"use client"

import { useEffect } from "react"

function ClientRedirect({ url }: { url: string }) {
  // Ensure URL has proper protocol
  let redirectUrl = url
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    redirectUrl = `https://${url}`
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      window.open(redirectUrl, "_blank")
    }, 1500)

    return () => clearTimeout(timer)
  }, [redirectUrl])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 mb-4">Redirecting you to your destination...</p>
        <p className="text-sm text-gray-500 break-all">{redirectUrl}</p>
        <a
          href={redirectUrl}
          className="mt-4 inline-block text-blue-600 hover:text-blue-800 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Click here if you're not redirected automatically
        </a>
      </div>
    </div>
  )
}

export default ClientRedirect

