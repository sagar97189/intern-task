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

    const { searchParams } = new URL(request.url)
    const shortCode = searchParams.get("code")

    try {
      if (!sql) {
        throw new Error("Database connection not available")
      }

      if (shortCode) {
        // Get specific URL by short code
        const result = await sql`
          SELECT id, original_url, short_code, created_at, click_count
          FROM urls 
          WHERE short_code = ${shortCode}
        `

        if (result.length === 0) {
          return NextResponse.json({ error: "URL not found" }, { status: 404 })
        }

        return NextResponse.json({
          id: result[0].id,
          originalUrl: result[0].original_url,
          shortCode: result[0].short_code,
          createdAt: result[0].created_at,
          clickCount: result[0].click_count,
        })
      } else {
        // Get all URLs (for admin dashboard)
        const result = await sql`
          SELECT id, original_url, short_code, created_at, click_count
          FROM urls 
          ORDER BY created_at DESC
          LIMIT 100
        `

        return NextResponse.json(
          result.map((row: any) => ({
            id: row.id,
            originalUrl: row.original_url,
            shortCode: row.short_code,
            createdAt: row.created_at,
            clickCount: row.click_count,
          })),
        )
      }
    } catch (dbError) {
      return NextResponse.json({ 
        error: "Database connection failed. Please check your DATABASE_URL configuration." 
      }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

