import { notFound } from "next/navigation"
import { neon } from "@neondatabase/serverless"
import ClientRedirect from "./redirect-client"
import ClientRedirectWithStorage from "./ClientRedirectWithStorage"

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null

interface PageProps {
  params: {
    shortCode: string
  }
}

export default async function RedirectPage({ params }: PageProps) {
  const { shortCode } = params

  // If no database connection, check localStorage for the original URL
  if (!sql) {
    
    // We need to use a client component to access localStorage
    return <ClientRedirectWithStorage shortCode={shortCode} />
  }

  try {
    const result = await sql`
      SELECT original_url, click_count
      FROM urls 
      WHERE short_code = ${shortCode}
    `

    if (result.length === 0) {
      notFound()
    }

    const originalUrl = result[0].original_url

    await sql`
      UPDATE urls 
      SET click_count = click_count + 1 
      WHERE short_code = ${shortCode}
    `

    return <ClientRedirect url={originalUrl} />
  } catch (error) {
    notFound()
  }
}

// Generate metadata for the page
export async function generateMetadata({ params }: PageProps) {
  const { shortCode } = params

  // If no database connection, return demo metadata
  if (!sql) {
    return {
      title: "Redirecting...",
      description: "Redirecting to demo URL",
    }
  }

  try {
    const result = await sql`
      SELECT original_url
      FROM urls 
      WHERE short_code = ${shortCode}
    `

    if (result.length === 0) {
      return {
        title: "URL Not Found",
        description: "The requested short URL could not be found.",
      }
    }

    return {
      title: "Redirecting...",
      description: `Redirecting to ${result[0].original_url}`,
    }
  } catch (error) {
    return {
      title: "Error",
      description: "An error occurred while processing the request.",
    }
  }
}

