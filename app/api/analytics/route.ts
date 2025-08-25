import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null

export async function GET(request: NextRequest) {
  try {
    // Check if DATABASE_URL is configured
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ 
        error: "Database not configured. Please set DATABASE_URL environment variable." 
      }, { status: 500 })
    }

    try {
      if (!sql) {
        throw new Error("Database connection not available")
      }

      // Get analytics data
      const totalUrls = await sql`SELECT COUNT(*) as count FROM urls`
      const totalClicks = await sql`SELECT SUM(click_count) as total FROM urls`
      const recentUrls = await sql`
        SELECT COUNT(*) as count 
        FROM urls 
        WHERE created_at >= NOW() - INTERVAL '24 hours'
      `

      const topUrls = await sql`
        SELECT original_url, short_code, click_count, created_at
        FROM urls 
        ORDER BY click_count DESC 
        LIMIT 10
      `

      return NextResponse.json({
        totalUrls: Number.parseInt(totalUrls[0].count),
        totalClicks: Number.parseInt(totalClicks[0].total) || 0,
        recentUrls: Number.parseInt(recentUrls[0].count),
        topUrls: topUrls.map((row: any) => ({
          originalUrl: row.original_url,
          shortCode: row.short_code,
          clickCount: row.click_count,
          createdAt: row.created_at,
        })),
      })
    } catch (dbError) {
      return NextResponse.json({ 
        error: "Database connection failed. Please check your DATABASE_URL configuration." 
      }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

