"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BarChart3, Link, MousePointer, Calendar, Search, ExternalLink, TrendingUp } from "lucide-react"

interface AnalyticsData {
  totalUrls: number
  totalClicks: number
  recentUrls: number
  topUrls: Array<{
    originalUrl: string
    shortCode: string
    clickCount: number
    createdAt: string
  }>
}

interface UrlData {
  id: number
  originalUrl: string
  shortCode: string
  createdAt: string
  clickCount: number
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [urls, setUrls] = useState<UrlData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setIsLoading(true)

      // Fetch analytics data
      const analyticsResponse = await fetch("/api/analytics")
      const analyticsData = await analyticsResponse.json()
      setAnalytics(analyticsData)

      // Fetch all URLs
      const urlsResponse = await fetch("/api/urls")
      const urlsData = await urlsResponse.json()
      setUrls(urlsData)
    } catch (error) {
      // Intentionally silent in production
    } finally {
      setIsLoading(false)
    }
  }

  const filteredUrls = urls.filter(
    (url) =>
      url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.shortCode.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const formatUrl = (url: string, maxLength = 50) => {
    return url.length > maxLength ? `${url.substring(0, maxLength)}...` : url
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-accent" />
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
            </div>
            <Button variant="outline" onClick={fetchData}>
              Refresh Data
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total URLs</CardTitle>
                <Link className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.totalUrls}</div>
                <p className="text-xs text-muted-foreground">All shortened URLs</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
                <MousePointer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.totalClicks}</div>
                <p className="text-xs text-muted-foreground">All time clicks</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent URLs</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.recentUrls}</div>
                <p className="text-xs text-muted-foreground">Last 24 hours</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Clicks</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.totalUrls > 0 ? Math.round(analytics.totalClicks / analytics.totalUrls) : 0}
                </div>
                <p className="text-xs text-muted-foreground">Per URL</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Top Performing URLs */}
        {analytics && analytics.topUrls.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Top Performing URLs</CardTitle>
              <CardDescription>URLs with the most clicks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.topUrls.slice(0, 5).map((url, index) => (
                  <div
                    key={url.shortCode}
                    className="flex items-center justify-between p-3 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">#{index + 1}</Badge>
                      <div>
                        <p className="font-medium text-sm">{formatUrl(url.originalUrl)}</p>
                        <p className="text-xs text-muted-foreground">/{url.shortCode}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-accent">{url.clickCount} clicks</p>
                      <p className="text-xs text-muted-foreground">{new Date(url.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All URLs Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All URLs</CardTitle>
                <CardDescription>Manage and view all shortened URLs</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search URLs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredUrls.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {searchTerm ? "No URLs match your search." : "No URLs found."}
                </p>
              ) : (
                filteredUrls.map((url) => (
                  <div key={url.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm truncate">{formatUrl(url.originalUrl, 60)}</p>
                        <Button size="sm" variant="ghost" onClick={() => window.open(url.originalUrl, "_blank")}>
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>/{url.shortCode}</span>
                        <span>{new Date(url.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={url.clickCount > 0 ? "default" : "secondary"}>{url.clickCount} clicks</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
