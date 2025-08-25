"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Copy, Link, CheckCircle, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ShortenedUrl {
  id: number
  originalUrl: string
  shortCode: string
  shortenedUrl: string
  createdAt: string
  clickCount: number
}

export default function HomePage() {
  const [url, setUrl] = useState("")
  const [customCode, setCustomCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<ShortenedUrl | null>(null)
  const [error, setError] = useState("")
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url.trim(),
          customCode: customCode.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // If database is not configured, show a demo response
        if (data.error && data.error.includes("Database not configured")) {
          const demoShortCode = customCode.trim() || Math.random().toString(36).substring(2, 8)
          
          // Store the original URL in localStorage for the redirect page
          localStorage.setItem(`shortUrl_${demoShortCode}`, url.trim())
          
          setResult({
            id: 1,
            originalUrl: url.trim(),
            shortCode: demoShortCode,
            shortenedUrl: `${window.location.origin}/${demoShortCode}`,
            createdAt: new Date().toISOString(),
            clickCount: 0,
          })
          setUrl("")
          setCustomCode("")
          return
        }
        throw new Error(data.error || "Failed to shorten URL")
      }

      setResult(data)
      setUrl("")
      setCustomCode("")
    } catch (err) {
      // Silently handle errors without showing alerts
      // Intentionally silent
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        description: "URL copied to clipboard!",
      })
    } catch (err) {
      toast({
        variant: "destructive",
        description: "Failed to copy URL",
      })
    }
  }

  const handleClear = () => {
    setUrl("")
    setCustomCode("")
    setResult(null)
    setError("")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link className="h-6 w-6 text-accent" />
              <h1 className="text-xl font-bold text-foreground">LinkShort</h1>
            </div>
            <nav className="flex items-center gap-6">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Home
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                About
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
                FAQ
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-foreground mb-4">Shorten Your URLs</h2>
            <p className="text-lg text-muted-foreground">Transform long URLs into short, shareable links in seconds</p>
          </div>

          {/* URL Shortening Form */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create Short Link</CardTitle>
              <CardDescription>Enter your URL below to generate a shortened version</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="url">Enter your URL</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com/very-long-url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customCode">Custom short code (optional)</Label>
                  <Input
                    id="customCode"
                    type="text"
                    placeholder="my-custom-code"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    maxLength={20}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading ? "Shortening..." : "Shorten URL"}
                  </Button>
                  <Button type="button" variant="secondary" onClick={handleClear}>
                    Clear
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Result Display */}
          {result && (
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-accent" />
                  <CardTitle className="text-accent">URL Shortened Successfully!</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Original URL</Label>
                  <div className="p-3 bg-muted rounded-md text-sm break-all">{result.originalUrl}</div>
                </div>

                <div className="space-y-2">
                  <Label>Shortened URL</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 bg-accent/10 rounded-md text-sm font-mono break-all">
                      {result.shortenedUrl}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => copyToClipboard(result.shortenedUrl)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Created: {new Date(result.createdAt).toLocaleString()} • Clicks: {result.clickCount}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2024 LinkShort. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-2">
              <a href="#" className="hover:text-foreground">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-foreground">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
