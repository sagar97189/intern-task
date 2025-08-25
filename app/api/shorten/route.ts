import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null

// Generate a random short code
function generateShortCode(length = 6): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Validate URL format
function isValidUrl(string: string): boolean {
  try {
    new URL(string)
    return true
  } catch (_) {
    return false
  }
}

export async function GET() {
  return NextResponse.json({
    message: "URL Shortener API - POST to this endpoint with { url, customCode? }",
  })
}

export async function POST(request: NextRequest) {
  try {
    // Check if DATABASE_URL is configured
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ 
        error: "Database not configured. Please set DATABASE_URL environment variable." 
      }, { status: 500 })
    }

    const { url, customCode } = await request.json()

    // Validate the URL
    if (!url || !isValidUrl(url)) {
      return NextResponse.json({ error: "Please provide a valid URL" }, { status: 400 })
    }

    // Generate or use custom short code
    let shortCode = customCode || generateShortCode()

    try {
      if (!sql) {
        throw new Error("Database connection not available")
      }

      // Ensure short code is unique
      let attempts = 0
      while (attempts < 5) {
        const existing = await sql`
          SELECT id FROM urls WHERE short_code = ${shortCode}
        `

        if (existing.length === 0) break

        if (customCode) {
          return NextResponse.json({ error: "Custom code already exists" }, { status: 409 })
        }

        shortCode = generateShortCode()
        attempts++
      }

      if (attempts >= 5) {
        return NextResponse.json({ error: "Unable to generate unique short code" }, { status: 500 })
      }

      // Insert the URL into database
      const result = await sql`
        INSERT INTO urls (original_url, short_code)
        VALUES (${url}, ${shortCode})
        RETURNING id, original_url, short_code, created_at, click_count
      `

      const shortenedUrl = `${request.nextUrl.origin}/${shortCode}`

      return NextResponse.json({
        id: result[0].id,
        originalUrl: result[0].original_url,
        shortCode: result[0].short_code,
        shortenedUrl,
        createdAt: result[0].created_at,
        clickCount: result[0].click_count,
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

